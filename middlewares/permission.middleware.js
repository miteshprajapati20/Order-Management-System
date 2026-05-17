const db = require("../models/index");
const { permission, role } = db;

exports.checkPermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userRole = await role.findByPk(req.user.roleId, {
        include: [{ model: permission, as: "permissions" }],
      });

      if (!userRole) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
        });
      }

      const userPermissions = userRole.permissions.map(
        (perm) => perm.permission
      );

      if (!userPermissions.some((perm) => requiredPermissions.includes(perm))) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action",
        });
      }


      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
};
