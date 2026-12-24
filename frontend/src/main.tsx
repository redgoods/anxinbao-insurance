import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import 'antd/dist/reset.css';
import App from './App';
import './styles.css';

const BODY_FONT =
  '"PingFang SC", "HarmonyOS Sans SC", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#1F3B33',
          colorLink: '#8C6A3F',
          colorInfo: '#1F3B33',
          colorSuccess: '#3C6B58',
          colorError: '#A6402F',
          colorWarning: '#B5822F',
          colorText: '#20302C',
          colorTextSecondary: '#6E7C76',
          colorBgContainer: '#FBF8F1',
          colorBgElevated: '#FBF8F1',
          colorBorder: 'rgba(19, 35, 32, 0.16)',
          borderRadius: 2,
          controlHeight: 38,
          fontFamily: BODY_FONT,
          fontSize: 14,
        },
        components: {
          Modal: { contentBg: '#FBF8F1', headerBg: '#FBF8F1' },
          Drawer: { colorBgElevated: '#FBF8F1' },
          Steps: { colorPrimary: '#1F3B33' },
          Button: { primaryShadow: 'none', defaultShadow: 'none' },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </React.StrictMode>,
);
