import { DataSource } from 'typeorm';
import { Permission } from '../../entities/permission.entity';
import { Role } from '../../entities/role.entity';
import { CreateRoleDto } from '../../models/role/dtos/create-role.dto';
import { RoleEnum } from '../../models/role/role.enum';

const roles: CreateRoleDto[] = [
  {
    name: RoleEnum.Admin,
    permissions: [
      { name: 'User.Create' },
      { name: 'User.Update' },
      { name: 'User.Delete' },
      { name: 'User.Get' },
      { name: 'FileElement.Create' },
      { name: 'FileElement.Update' },
      { name: 'FileElement.Delete' },
      { name: 'FileElement.Get' },
      { name: 'Category.Create' },
      { name: 'Category.Update' },
      { name: 'Category.Delete' },
      { name: 'Category.Get' },
      { name: 'Article.Create' },
      { name: 'Article.Update' },
      { name: 'Article.Delete' },
      { name: 'Article.Get' },
      { name: 'Customer.Create' },
      { name: 'Customer.Update' },
      { name: 'Customer.Delete' },
      { name: 'Customer.Get' },
      { name: 'StockMovement.Create' },
      { name: 'StockMovement.Get' },
    ],
  },
  {
    name: RoleEnum.User,
    permissions: [
      { name: 'User.Update' },
      { name: 'User.Delete' },
      { name: 'User.Get' },
      { name: 'FileElement.Create' },
      { name: 'FileElement.Update' },
      { name: 'FileElement.Delete' },
      { name: 'FileElement.Get' },
      { name: 'Category.Get' },
      { name: 'Article.Get' },
      { name: 'Customer.Get' },
      { name: 'StockMovement.Get' },
    ],
  },
];

export async function seedRolePermissions(
  dataSource: DataSource,
): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);
  const permissionRepository = dataSource.getRepository(Permission);

  const promises = roles.map(async (role) => {
    let roleRecord = await roleRepository.findOne({
      relations: {
        permissions: true,
      },
      where: { name: role.name },
    });
    if (!roleRecord) {
      roleRecord = roleRepository.create(role);
    } else {
      roleRecord.permissions = role.permissions.map((permission) => {
        const permissionRecord = roleRecord.permissions.find(
          ({ name }) => name == permission.name,
        );
        if (permissionRecord) return permissionRecord;
        return permissionRepository.create(permission);
      });
    }
    return roleRepository.save(roleRecord);
  });

  await Promise.all(promises);
}
