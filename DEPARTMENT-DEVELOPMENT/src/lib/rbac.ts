export type RoleCode="THE_CREATOR"|"OWNER"|"DEPARTMENT_ADMIN"|"LEAD_DEVELOPER"|"SENIOR_DEVELOPER"|"DEVELOPER"|"JUNIOR_DEVELOPER"|"DESIGNER"|"MODERATOR"|"SUPPORT"|"QA_TESTER"|"PARTNER"|"MEMBER";
export type Permission="prefix.read"|"prefix.manage"|"product.moderate"|"user.manage"|"order.review"|"role.manage"|"security.manage"|"owner.critical";
const grants:Record<RoleCode,Permission[]>={
 THE_CREATOR:["prefix.read","prefix.manage","product.moderate","user.manage","order.review","role.manage","security.manage","owner.critical"],
 OWNER:["prefix.read","prefix.manage","product.moderate","user.manage","order.review","role.manage","security.manage"],
 DEPARTMENT_ADMIN:["prefix.read","product.moderate","order.review"],LEAD_DEVELOPER:["prefix.read"],SENIOR_DEVELOPER:["prefix.read"],DEVELOPER:["prefix.read"],JUNIOR_DEVELOPER:["prefix.read"],DESIGNER:["prefix.read"],MODERATOR:["prefix.read","product.moderate"],SUPPORT:["prefix.read","order.review"],QA_TESTER:["prefix.read"],PARTNER:["prefix.read"],MEMBER:["prefix.read"]
};
/** UI helper only. Every server endpoint/action must independently authorize the session. */
export function hasPermission(roles:RoleCode[],permission:Permission){return roles.some(r=>grants[r].includes(permission));}
export function canAssignRole(actor:RoleCode[],target:RoleCode){if(target==="THE_CREATOR")return actor.includes("THE_CREATOR");if(actor.includes("THE_CREATOR"))return true;return actor.includes("OWNER")&&target!=="OWNER";}
export function canChangeOwnerSecurity(actor:RoleCode[]){return actor.includes("THE_CREATOR");}
