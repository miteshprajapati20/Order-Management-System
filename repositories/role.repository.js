const db = require("../models/index");
const { role, permission, role_has_permission } = db;

exports.getRoleById = async (id) => {
  try {
    const roleItem = await role.findByPk(id, {
      include: [{ model: permission, as: 'permissions' }],
    });
    return roleItem;
  } catch (error) {
    throw error;
  }
};

exports.createRole = async (details) => {
  try {
    const newRole = await role.create(details);
    return newRole;
  } catch (error) {
    throw error;
  }
};

exports.updateRole = async (id, details) => {
  try {
    const roleItem = await role.findByPk(id);
    if (!roleItem) return null;
    await roleItem.update(details);
    return roleItem;
  } catch (error) {
    throw error;
  }
};

exports.deleteRole = async (id) => {
  try {
    const roleItem = await role.findByPk(id);
    if (!roleItem) return null;
    await roleItem.destroy();
    return true;
  } catch (error) {
    throw error;
  }
};

exports.assignPermissionToRole = async (roleId, permissionId) => {
  try {
    const newRolePermission = await role_has_permission.create({
      role_id: roleId,
      permission_id: permissionId,
    });
    return newRolePermission;
  } catch (error) {
    throw error;
  }
};
