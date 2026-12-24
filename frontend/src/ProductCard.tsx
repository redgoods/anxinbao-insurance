import { ArrowRightOutlined } from '@ant-design/icons';
import { useState } from 'react';

import { CATEGORY_LABELS } from './categoryLabels';
import type { InsuranceCategory, Product } from './types';

const CATEGORY_MONOGRAMS: Record<InsuranceCategory, string> = {
  medical: '医',
  critical_illness: '重',
  life: '寿',
  accident: '意',
};

interface ProductCardProps {
  product: Product;
  index?: number;
  onView: (product: Product) => void;
}

export function ProductCard({ product, index = 0, onView }: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="product-card">
      <div className={`product-card__media product-card__media--${product.category}`}>
        {!imageFailed && product.image_url ? (
          <img
            src={product.image_url}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="product-card__monogram">
            <i>{CATEGORY_MONOGRAMS[product.category] ?? '保'}</i>
          </span>
        )}
        <span className="product-card__tag">{CATEGORY_LABELS[product.category]}</span>
        <span className="product-card__no">No.{String(index + 1).padStart(2, '0')}</span>
      </div>
      <div className="product-card__body">
        <p className="product-card__insurer">{product.insurer}</p>
        <h3 title={product.name}>{product.name}</h3>
        <p className="product-card__desc">{product.description}</p>
        <ul className="product-card__points">
          {product.highlights.slice(0, 3).map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
        <p className="product-card__target">
          <span>适合</span>
          {product.target_group}
        </p>
      </div>
      <div className="product-card__foot">
        <p className="product-card__price">
          <span>¥</span>
          <strong>{product.min_premium.toLocaleString('zh-CN')}</strong>
          <em>起 / 年</em>
        </p>
        <button type="button" className="card-link" onClick={() => onView(product)}>
          查看详情 <ArrowRightOutlined />
        </button>
      </div>
    </article>
  );
}
