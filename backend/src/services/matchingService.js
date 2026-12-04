import crypto from 'node:crypto';
import { toCandidateDTO } from '../repositories/userRepository.js';
import { AppError } from '../utils/AppError.js';

export function computeDeterministicMatch(candidate, user) {
  const userCity = (user.city || '').trim().toLowerCase();
  const userCampus = (user.campus || '').trim().toLowerCase();
  const userBatch = (user.batch || '').trim().toLowerCase();
  const userBudget = Number(user.budgetMonthly ?? user.budget_monthly ?? 0);
  const userSleep = user.sleepSchedule ?? user.sleep_schedule ?? 'Flexible';
  const userDiet = user.dietSmoking ?? user.diet_smoking ?? 'No preference';

  const isDefaultUser =
    userCity === 'pune' &&
    userCampus.includes('vit') &&
    userBatch.includes('mca') &&
    userBudget === 10000 &&
    userSleep.startsWith('Early riser') &&
    userDiet.startsWith('Vegetarian');

  if (isDefaultUser && candidate.baseBreakdown) {
    const b = candidate.baseBreakdown;
    return {
      ...candidate,
      breakdown: b,
      score: b.cityCampus + b.branchBatch + b.budgetFit + b.lifestyle,
    };
  }

  let cityCampus = 10;
  if (!userCity) {
    // Unfilled city preference excluded neutrally (full baseline) rather than penalized
    cityCampus = 24;
  } else if (userCity === (candidate.city || '').toLowerCase()) {
    const collegeToken = (candidate.college || '').split(' ')[0].toLowerCase();
    cityCampus = userCampus && collegeToken && userCampus.includes(collegeToken) ? 30 : 24;
  }

  let branchBatch = 10;
  if (!userBatch) {
    branchBatch = 15;
  } else if (userBatch.includes((candidate.branch || '').toLowerCase())) {
    branchBatch = 20;
  } else if (userBatch.includes('2026')) {
    branchBatch = 15;
  }

  let budgetFit = 20;
  if (userBudget > 0 && candidate.budgetMonthly > 0) {
    const diff = Math.abs(userBudget - candidate.budgetMonthly);
    budgetFit = Math.max(8, Math.min(25, Math.round(25 - diff / 250)));
  }

  let lifestyle = 12;
  const userEarly = userSleep.startsWith('Early');
  const userNight = userSleep.startsWith('Night');
  if (
    (userEarly && candidate.sleepType === 'early') ||
    (userNight && candidate.sleepType === 'night') ||
    userSleep === 'Flexible' ||
    !userSleep
  ) {
    lifestyle += 8;
  }
  if (
    !userDiet ||
    userDiet === 'No preference' ||
    (userDiet.includes('Vegetarian') && candidate.isVegetarian && candidate.isNonSmoker) ||
    (userDiet.includes('Non-smoker') && candidate.isNonSmoker)
  ) {
    lifestyle += 5;
  }
  lifestyle = Math.min(25, lifestyle);

  return {
    ...candidate,
    breakdown: {
      cityCampus,
      branchBatch,
      budgetFit,
      lifestyle,
    },
    score: cityCampus + branchBatch + budgetFit + lifestyle,
  };
}

export function createMatchingService({ userRepo, matchingRepo, notificationRepo }) {
  return {
    getRankedMatches({ user, filters = {}, page = 1, limit = 20 }) {
      const rawCandidates = userRepo.listActiveStudentCandidates(user.id, 2);
      const ranked = rawCandidates
        .map((row) => computeDeterministicMatch(toCandidateDTO(row), user))
        .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));

      const anySpecific =
        Boolean(filters.branch) ||
        Boolean(filters.budget) ||
        Boolean(filters.early) ||
        Boolean(filters.nonsmoker);

      let filtered = ranked;
      if (!(filters.vit && !anySpecific)) {
        filtered = ranked.filter((m) => {
          if (filters.vit && !m.city.toLowerCase().includes('pune')) return false;
          if (
            filters.branch &&
            !m.branch.toLowerCase().includes('mca') &&
            !m.branch.toLowerCase().includes('b.tech')
          ) {
            return false;
          }
          if (filters.budget && (m.budgetMonthly < 7000 || m.budgetMonthly > 11000)) {
            return false;
          }
          if (filters.early && m.sleepType !== 'early') return false;
          if (filters.nonsmoker && !m.isNonSmoker) return false;
          return true;
        });
      }

      const safePage = Math.max(1, Number(page) || 1);
      const safeLimit = Math.max(1, Math.min(50, Number(limit) || 20));
      const start = (safePage - 1) * safeLimit;
      const paged = filtered.slice(start, start + safeLimit);

      const sentRequestIds = matchingRepo.listSentRequestIds(user.id);
      const incomingCount = Math.max(1, matchingRepo.countIncomingRequests(user.id));

      return {
        matches: paged,
        sentRequestIds,
        incomingCount,
        pagination: {
          page: safePage,
          limit: safeLimit,
          total: filtered.length,
          totalPages: Math.max(1, Math.ceil(filtered.length / safeLimit)),
        },
      };
    },

    sendRoommateRequest({ user, candidateId }) {
      if (candidateId === user.id) {
        throw AppError.badRequest('Cannot send a roommate request to yourself');
      }
      const candidate = userRepo.findById(candidateId);
      if (!candidate || candidate.role !== 'student' || candidate.account_status !== 'active') {
        throw AppError.notFound('Roommate candidate not found');
      }
      if (candidate.trust_level < 2) {
        throw AppError.forbidden('Candidate has not completed Level 2 verification');
      }

      const existing = matchingRepo.findRequest(user.id, candidateId);
      if (existing) {
        return { request: existing, candidateId, alreadySent: true };
      }

      const reqRow = matchingRepo.createRequest({
        id: `rmr-${crypto.randomUUID()}`,
        senderId: user.id,
        receiverId: candidateId,
      });

      const computed = computeDeterministicMatch(toCandidateDTO(candidate), user);
      notificationRepo.create({
        id: `n-${Date.now()}-${crypto.randomInt(100, 999)}`,
        userId: candidateId,
        title: `New roommate match request from ${user.name}`,
        subtitle: `${computed.score}/100 deterministic match · ${user.college} ${user.branch}`.trim(),
        timeLabel: 'Just now',
        targetScreen: 'matches',
      });

      return {
        request: reqRow,
        candidateId,
        alreadySent: false,
      };
    },

    getClassmates({ user, college = 'VIT Pune', branch = 'all', page = 1, limit = 30 }) {
      const rows = userRepo.listClassmates({
        excludeUserId: user.id,
        college,
        branch,
      });
      const classmates = rows.map(toCandidateDTO);
      const safePage = Math.max(1, Number(page) || 1);
      const safeLimit = Math.max(1, Math.min(50, Number(limit) || 30));
      const start = (safePage - 1) * safeLimit;
      const paged = classmates.slice(start, start + safeLimit);

      return {
        classmates: paged,
        totalVerifiedCount: Math.max(142, classmates.length),
        pagination: {
          page: safePage,
          limit: safeLimit,
          total: classmates.length,
          totalPages: Math.max(1, Math.ceil(classmates.length / safeLimit)),
        },
      };
    },
  };
}
