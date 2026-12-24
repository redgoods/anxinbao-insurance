import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  HeartOutlined,
  IdcardOutlined,
  PayCircleOutlined,
} from '@ant-design/icons';
import { Alert, Button, Steps } from 'antd';
import { useState } from 'react';

import { ApiError, markPlanItemInsured } from './api';
import { Brand } from './Brand';
import type { AuthSession } from './types';

interface ApplicationPageProps {
  session: AuthSession;
  onBack: () => void;
  onSessionExpired: () => void;
}

const APPLICATION_STEPS = [
  { title: '保费试算', icon: <PayCircleOutlined /> },
  { title: '客户告知', icon: <FileTextOutlined /> },
  { title: '健康告知', icon: <HeartOutlined /> },
  { title: '保单信息', icon: <IdcardOutlined /> },
  { title: '确认支付', icon: <CheckCircleOutlined /> },
];

export function ApplicationPage({ session, onBack, onSessionExpired }: ApplicationPageProps) {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('product_id');
  const planId = params.get('plan_id');
  const itemId = params.get('item_id');
  const [currentStep, setCurrentStep] = useState(0);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    if (!planId || !itemId || paying || paid) return;
    setPaying(true);
    setError(null);
    try {
      await markPlanItemInsured(session.user.id, planId, itemId);
      setPaid(true);
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 401) {
        onSessionExpired();
        return;
      }
      setError(reason instanceof Error ? reason.message : '支付失败，请稍后重试');
    } finally {
      setPaying(false);
    }
  }

  const isLastStep = currentStep === APPLICATION_STEPS.length - 1;

  return (
    <div className="application-page">
      <header className="advisor-header">
        <Brand subtitle="投保流程" />
        <div className="advisor-header__right">
          <span className="user-chip">
            <i aria-hidden="true" />
            {session.user.displayName || session.user.username}
          </span>
          <button type="button" className="link-btn" onClick={onBack}>
            <ArrowLeftOutlined /> 返回顾问
          </button>
        </div>
      </header>

      <main className="application-shell">
        <aside className="application-aside">
          <p className="eyebrow">APPLICATION / 投保</p>
          <h1>
            为这份安心，
            <br />
            做最后确认。
          </h1>
          <dl className="application-aside__facts">
            <div>
              <dt>产品编号</dt>
              <dd>{productId ?? '未选择'}</dd>
            </div>
            <div>
              <dt>方案编号</dt>
              <dd>{planId ?? '—'}</dd>
            </div>
            <div>
              <dt>方案项</dt>
              <dd>{itemId ?? '—'}</dd>
            </div>
            <div>
              <dt>当前状态</dt>
              <dd className={paid ? 'is-done' : undefined}>{paid ? '投保成功' : '待确认'}</dd>
            </div>
          </dl>
          <p className="application-aside__note">演示流程不会真实扣款，保单状态将同步到顾问会话中。</p>
        </aside>

        <section className="application-flow">
          <p className="eyebrow">05 STEPS</p>
          <Steps current={paid ? APPLICATION_STEPS.length : currentStep} items={APPLICATION_STEPS} />
          {error ? <Alert showIcon type="error" message={error} /> : null}
          {paid ? (
            <div className="application-done">
              <CheckCircleOutlined />
              <h2>投保成功</h2>
              <p>保单状态已更新，可回到顾问会话继续查看这份保单。</p>
            </div>
          ) : (
            <div className="application-step-body">
              <span className="application-step-body__index">
                {String(currentStep + 1).padStart(2, '0')} / {String(APPLICATION_STEPS.length).padStart(2, '0')}
              </span>
              <h2>{APPLICATION_STEPS[currentStep].title}</h2>
              <p>演示版本暂不填写本步骤内容，点击按钮直接进入下一步。</p>
              {!planId || !itemId ? (
                <Alert
                  showIcon
                  type="warning"
                  message="缺少方案项信息"
                  description="当前入口没有携带 plan_id 或 item_id，无法在支付后更新投保状态。请从保险方案产品卡片进入投保流程。"
                />
              ) : null}
              <div className="application-actions">
                {currentStep > 0 ? (
                  <button type="button" className="btn btn--outline" onClick={() => setCurrentStep((step) => step - 1)}>
                    上一步
                  </button>
                ) : null}
                {isLastStep ? (
                  <Button
                    type="primary"
                    size="large"
                    icon={<PayCircleOutlined />}
                    loading={paying}
                    disabled={!planId || !itemId}
                    onClick={() => void pay()}
                  >
                    确认支付
                  </Button>
                ) : (
                  <Button type="primary" size="large" onClick={() => setCurrentStep((step) => step + 1)}>
                    下一步
                  </Button>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
