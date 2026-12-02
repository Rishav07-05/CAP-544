export function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function getActivityStatusInfo(activity) {
  const requiredParticipants = Number(activity?.requiredParticipants) || 0;
  const spotsFilled = activity?.registrationCount ?? activity?.participants?.length ?? 0;
  const spotsLeft = Math.max(0, requiredParticipants - spotsFilled);
  const deadline = activity?.registrationDeadline || activity?.deadline || '';
  const todayIST = getTodayIST();

  if (activity?.status === 'cancelled') {
    return {
      key: 'cancelled',
      label: 'Cancelled',
      badgeClass: 'bg-[#181818] text-[#FA3518] border border-[#FA3518]/40',
      canJoin: false,
      spotsFilled,
      spotsLeft,
    };
  }

  if (activity?.status === 'closed') {
    return {
      key: 'closed',
      label: 'Closed',
      badgeClass: 'bg-[#181818] text-[#CFBFA0/75] border border-[#292929]',
      canJoin: false,
      spotsFilled,
      spotsLeft,
    };
  }

  if (deadline && todayIST > deadline) {
    return {
      key: 'expired',
      label: 'Expired',
      badgeClass: 'bg-[#181818] text-[#FA3518] border border-[#FA3518]/40',
      canJoin: false,
      spotsFilled,
      spotsLeft,
    };
  }

  if (requiredParticipants > 0 && spotsLeft === 0) {
    return {
      key: 'full',
      label: 'Full',
      badgeClass: 'bg-[#181818] text-[#FA3518] border border-[#FA3518]/40',
      canJoin: false,
      spotsFilled,
      spotsLeft,
    };
  }

  return {
    key: 'open',
    label: requiredParticipants > 0 ? `Open • ${spotsLeft} left` : 'Open',
    badgeClass: 'bg-[#FA3518] text-black font-semibold',
    canJoin: true,
    spotsFilled,
    spotsLeft,
  };
}
