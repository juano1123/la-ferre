import { PermissionManagerArticle } from './permission-manager-article';
import { PermissionManagerCategory } from './permission-manager-category';
import { PermissionManagerCustomer } from './permission-manager-customer';
import { PermissionManagerFileElement } from './permission-manager-file-element';
import { PermissionManagerStockMovement } from './permission-manager-stock-movement';
import { PermissionManagerUser } from './permission-manager-user';

export const PermissionManager = {
  ...PermissionManagerUser,
  ...PermissionManagerFileElement,
  ...PermissionManagerCategory,
  ...PermissionManagerCustomer,
  ...PermissionManagerArticle,
  ...PermissionManagerStockMovement,
};
