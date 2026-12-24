import {
  ArrowDownOutlined,
  ArrowRightOutlined,
  LoginOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Modal } from 'antd';
import { useEffect, useState } from 'react';

import { listProducts } from './api';
import { AuthModal } from './AuthModal';
import { Brand, Emblem, Seal } from './Brand';
import { CATEGORY_LABELS } from './categoryLabels';
import { ProductCard } from './ProductCard';
import type { AuthSession, InsuranceCategory, Product } from './types';

type CategoryFilter = InsuranceCategory | 'all';

const CATEGORY_OPTIONS: Array<{ label: string; value: CategoryFilter }> = [
  { label: '全部', value: 'all' },
  { label: '医疗险', value: 'medical' },
  { label: '重疾险', value: 'critical_illness' },
  { label: '寿险', value: 'life' },
  { label: '意外险', value: 'accident' },
];

const MARQUEE_ITEMS = [
  '百万医疗险',
  '重疾险',
  '定期寿险',
  '意外险',
  '条款逐条解读',
  '多家产品比较',
  '顾问全程陪同',
  '保费透明试算',
];

const PROMISES = [
  {
    index: '01',
    title: '产品放在一起比',
    text: '同一类保障横向排开，保额、免赔、保费一眼看清，不必在十几个页面之间来回切换。',
  },
  {
    index: '02',
    title: '条款不看结论看原文',
    text: '每条建议都标注引用条款与注册号，点开即可核对原文，理解建立在文字之上。',
  },
  {
    index: '03',
    title: '方案由你确认后才生效',
    text: '顾问给出组合建议，是否保存、是否投保由你决定，任何一步都可以停下来继续调整。',
  },
];

interface HomePageProps {
  session: AuthSession | null;
  initialAuthOpen?: boolean;
  onAuthenticated: (session: AuthSession) => void;
  onLogout: () => void;
  onConsult: () => void;
}

export function HomePage({
  session,
  initialAuthOpen = false,
  onAuthenticated,
  onLogout,
  onConsult,
}: HomePageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authOpen, setAuthOpen] = useState(initialAuthOpen);
  const [consultAfterLogin, setConsultAfterLogin] = useState(initialAuthOpen);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    listProducts(category, controller.signal)
      .then(setProducts)
      .catch((reason) => {
        if (reason instanceof DOMException && reason.name === 'AbortError') return;
        setError(reason instanceof Error ? reason.message : '产品加载失败');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, reloadKey]);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-inview'));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [products.length, loading]);

  function openAuth(continueToAdvisor = false) {
    setConsultAfterLogin(continueToAdvisor);
    setAuthOpen(true);
  }

  function consult() {
    if (session) {
      onConsult();
      return;
    }
    openAuth(true);
  }

  function authenticated(nextSession: AuthSession) {
    onAuthenticated(nextSession);
    setAuthOpen(false);
    if (consultAfterLogin) onConsult();
    setConsultAfterLogin(false);
  }

  return (
    <div className="page-shell">
      <header className="site-header">
        <div className="site-header__inner">
          <Brand href="/" />
          <nav className="site-nav" aria-label="主导航">
            <a className="is-active" href="#products">产品目录</a>
            <a href="#service">服务方式</a>
            <button type="button" onClick={consult}>智能顾问</button>
          </nav>
          <div className="site-actions">
            {session ? (
              <>
                <span className="user-chip">
                  <i aria-hidden="true" />
                  {session.user.displayName || session.user.username}
                </span>
                <button type="button" className="link-btn" onClick={onLogout}>
                  <LogoutOutlined /> 退出
                </button>
              </>
            ) : (
              <button type="button" className="link-btn" onClick={() => openAuth()}>
                <LoginOutlined /> 登录
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero__inner">
            <div className="hero__copy">
              <p className="eyebrow">ANXINBAO · 保险优选</p>
              <h1 className="hero__title">
                <span>把不确定的明天，</span>
                <span>交给确定的<em>保障</em>。</span>
              </h1>
              <p className="hero__lede">
                汇集多家保险公司的产品，条款重点逐条摊开。从比较、试算到投保，由顾问陪你走完每一步。
              </p>
              <div className="hero__actions">
                <button type="button" className="btn btn--brass" onClick={consult}>
                  让顾问帮我选 <ArrowRightOutlined />
                </button>
                <a className="hero__link" href="#products">
                  浏览全部产品 <ArrowDownOutlined />
                </a>
              </div>
            </div>
            <div className="hero__visual">
              <Emblem />
              <Seal className="hero__seal" />
              <p className="hero__vertical">以条款为凭 · 以合同为准</p>
            </div>
          </div>
          <div className="hero__stats">
            <div>
              <span>可比较产品</span>
              <strong>{loading ? '—' : String(products.length).padStart(2, '0')}<em>款</em></strong>
            </div>
            <div>
              <span>保障品类</span>
              <strong>04<em>类</em></strong>
            </div>
            <div>
              <span>顾问响应</span>
              <strong>7×24<em>小时</em></strong>
            </div>
            <div>
              <span>信息口径</span>
              <strong>条款<em>为准</em></strong>
            </div>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            {[0, 1].map((copy) => (
              <div className="marquee__group" key={copy}>
                {MARQUEE_ITEMS.map((item) => (
                  <span key={`${copy}-${item}`}>{item}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="catalog" id="products">
          <div className="section-head reveal">
            <p className="eyebrow">01 / 产品目录</p>
            <div className="section-head__row">
              <h2>按需求，慢慢挑</h2>
              <span className="section-head__meta">
                {loading ? '正在加载' : `共 ${products.length} 款`}
              </span>
            </div>
            <p className="section-head__lede">
              先确定你担心的那件事，再比较保额、免赔与保费。所有价格均为参考，最终以投保页试算为准。
            </p>
          </div>

          <div className="filters reveal" role="tablist" aria-label="按保险类型筛选">
            {CATEGORY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={category === option.value}
                className={category === option.value ? 'filters__item is-active' : 'filters__item'}
                onClick={() => setCategory(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>

          {error ? (
            <div className="catalog__notice reveal">
              <p className="eyebrow">连接异常</p>
              <h3>产品暂时没能加载出来</h3>
              <p>{error}</p>
              <button type="button" className="btn btn--ink" onClick={() => setReloadKey((value) => value + 1)}>
                重新加载
              </button>
            </div>
          ) : loading ? (
            <div className="product-grid" aria-label="产品加载中">
              {Array.from({ length: 6 }, (_, index) => (
                <div className="product-skeleton" key={index}>
                  <span className="product-skeleton__media" />
                  <span className="product-skeleton__line" />
                  <span className="product-skeleton__line product-skeleton__line--short" />
                  <span className="product-skeleton__line product-skeleton__line--tiny" />
                </div>
              ))}
            </div>
          ) : products.length ? (
            <div className="product-grid">
              {products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} onView={setSelectedProduct} />
              ))}
            </div>
          ) : (
            <div className="catalog__notice reveal">
              <p className="eyebrow">暂无结果</p>
              <h3>这一类暂时没有在售产品</h3>
              <p>换一个类别看看，或者直接让顾问帮你梳理需求。</p>
            </div>
          )}
        </section>

        <section className="promise" id="service">
          <div className="promise__inner">
            <div className="promise__lead reveal">
              <p className="eyebrow">02 / 我们的方式</p>
              <h2>保险不该是<br />一份看不懂的合同。</h2>
              <p>我们把解释成本留给自己，把判断权交还给你。</p>
            </div>
            <div className="promise__list">
              {PROMISES.map((item) => (
                <article className="promise__item reveal" key={item.index}>
                  <span className="promise__index">{item.index}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cta">
          <div className="cta__inner reveal">
            <p className="eyebrow">03 / 开始</p>
            <h2>先从一句话开始。</h2>
            <p>告诉顾问你的年龄、预算和担心的事，剩下的交给流程。</p>
            <button type="button" className="btn btn--ink" onClick={consult}>
              让顾问帮我选 <ArrowRightOutlined />
            </button>
          </div>
          <Seal className="cta__seal" />
        </section>
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <div className="footer__brand">
            <Brand />
            <p>选对保障，让生活留有余地。</p>
          </div>
          <div className="footer__cols">
            <div>
              <h5>产品</h5>
              <a href="#products">医疗险</a>
              <a href="#products">重疾险</a>
              <a href="#products">寿险</a>
              <a href="#products">意外险</a>
            </div>
            <div>
              <h5>服务</h5>
              <a href="#service">服务方式</a>
              <button type="button" onClick={consult}>智能顾问</button>
            </div>
          </div>
        </div>
        <div className="footer__base">
          <span>© {new Date().getFullYear()} 安心保 · 保险优选平台</span>
          <span>保险产品信息仅供参考，具体保障责任以保险合同与实际投保页面为准。</span>
        </div>
      </footer>

      <AuthModal
        open={authOpen}
        onCancel={() => {
          setAuthOpen(false);
          setConsultAfterLogin(false);
        }}
        onSuccess={authenticated}
      />

      <Modal
        className="product-modal"
        open={selectedProduct !== null}
        title={null}
        footer={null}
        width={720}
        centered
        onCancel={() => setSelectedProduct(null)}
      >
        {selectedProduct ? (
          <div className="product-sheet">
            <p className="eyebrow">{CATEGORY_LABELS[selectedProduct.category]} / PRODUCT</p>
            <h2>{selectedProduct.name}</h2>
            <p className="product-sheet__insurer">{selectedProduct.insurer}</p>
            <p className="product-sheet__desc">{selectedProduct.description}</p>
            <dl className="product-sheet__facts">
              <div>
                <dt>承保公司</dt>
                <dd>{selectedProduct.insurer}</dd>
              </div>
              <div>
                <dt>保险类型</dt>
                <dd>{CATEGORY_LABELS[selectedProduct.category]}</dd>
              </div>
              <div>
                <dt>适合人群</dt>
                <dd>{selectedProduct.target_group}</dd>
              </div>
              <div>
                <dt>保费参考</dt>
                <dd>¥{selectedProduct.min_premium.toLocaleString('zh-CN')} 起 / 年</dd>
              </div>
            </dl>
            <h4>产品亮点</h4>
            <ol className="product-sheet__points">
              {selectedProduct.highlights.map((item, index) => (
                <li key={item}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {item}
                </li>
              ))}
            </ol>
            <div className="product-sheet__actions">
              <button type="button" className="btn btn--outline" onClick={() => setSelectedProduct(null)}>
                关闭
              </button>
              <button type="button" className="btn btn--ink" onClick={consult}>
                咨询顾问 <ArrowRightOutlined />
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
