import { formatPrice } from '../utils/format';
import { categoryNames } from '../data/sample';

export default function ProductRow({ product, categoryName, onEdit, onDelete }) {
  const isActive = product.status === 'active';
  const catName = categoryName ?? categoryNames[product.category] ?? product.category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{catName}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Cháy hàng</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span data-testid="product-status" className={isActive ? 'badge badge-green' : 'badge badge-gray'}>
          {isActive ? 'Đang bày bán' : 'Tạm ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <button type="button" data-testid="edit-button" onClick={() => onEdit?.(product)} style={{backgroundColor: '#ffffff', color: '#000000', borderRadius: '6px', border: '1px solid #ccc', padding: '6px 12px', marginRight: '6px'}}>Sửa</button>
        <button type="button" data-testid="delete-button" onClick={() => onDelete?.(product)} style={{backgroundColor: '#ffffff', color: '#ff0000', borderRadius: '6px', border: '1px solid #ff0000', padding: '6px 12px'}}>Xoá</button>
      </td>
    </tr>
  );
}