export function isActivePlus(user) {
  return user?.aiPlan === "PLUS" &&
    (!user.aiPlusExpiredAt || new Date(user.aiPlusExpiredAt) > new Date());
}
