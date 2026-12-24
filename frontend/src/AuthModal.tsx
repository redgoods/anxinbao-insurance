import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Form, Input, Modal } from 'antd';

import { DEFAULT_SESSION } from './auth';
import { BrandMark, Seal } from './Brand';
import type { AuthSession } from './types';

interface AuthModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: (session: AuthSession) => void;
}

interface AuthFormValues {
  username: string;
  password: string;
}

export function AuthModal({
  open,
  onCancel,
  onSuccess,
}: AuthModalProps) {
  function submit() {
    onSuccess(DEFAULT_SESSION);
  }

  return (
    <Modal
      className="auth-modal"
      open={open}
      title={null}
      footer={null}
      width={880}
      onCancel={onCancel}
      destroyOnHidden
      centered
    >
      <div className="auth">
        <aside className="auth__aside">
          <div>
            <BrandMark className="auth__mark" />
            <p className="eyebrow">MEMBER ACCESS</p>
            <h2>
              把复杂的条款，
              <br />
              讲成你听得懂的话。
            </h2>
          </div>
          <p className="auth__aside-note">
            登录后可保存咨询记录与保险方案，随时回到上一次的进度继续比较。
          </p>
          <Seal className="auth__seal" />
        </aside>
        <div className="auth__panel">
          <h3>登录安心保</h3>
          <p className="auth__panel-lede">演示环境已预填账号，点击进入即可。</p>
          <Form<AuthFormValues>
            layout="vertical"
            initialValues={{ username: 'member', password: '123456' }}
            onFinish={submit}
            requiredMark={false}
          >
            <Form.Item
              label="用户名"
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
            >
              <Input prefix={<UserOutlined />} size="large" readOnly />
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, min: 6, message: '密码至少需要 6 位' }]}
            >
              <Input.Password prefix={<LockOutlined />} size="large" readOnly />
            </Form.Item>
            <button className="btn btn--ink btn--block" type="submit">
              进入安心保
            </button>
          </Form>
          <p className="auth__legal">继续即表示同意《服务协议》与《隐私政策》。</p>
        </div>
      </div>
    </Modal>
  );
}
