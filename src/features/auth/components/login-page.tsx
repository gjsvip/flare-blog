import type { useSocialLogin } from "../hooks/use-social-login";
import { Button } from "@/components/ui/button";
import { StatusText } from "@/components/ui/status-text";

interface LoginPageProps {
  socialLogin: ReturnType<typeof useSocialLogin>;
}

/**
 * 登录页。
 *
 * 全站只有一种身份：渡劫账号。所以这里没有邮箱表单、没有密码框、没有注册
 * 链接——保留任何一项都会在博客里长出第二套账号，与渡劫号分裂。
 * 老用户第一次用渡劫号登录时，博客按邮箱自动认领原账号。
 */
export function LoginPage({ socialLogin }: LoginPageProps) {
  return (
    <div className="auth-page">
      <header className="auth-heading">
        <h1>登录</h1>
        <p>用一个渡劫账号，登录所有渡劫项目。</p>
      </header>
      {socialLogin.errorMessage && (
        <StatusText error>{socialLogin.errorMessage}</StatusText>
      )}
      <Button
        type="button"
        variant="primary"
        size="lg"
        className="auth-action"
        disabled={socialLogin.isLoading}
        loading={socialLogin.isLoading}
        onClick={() => void socialLogin.handleDujieLogin()}
      >
        用渡劫账号登录
      </Button>
      <p className="auth-note">没有账号也可以直接登录，首次进入自动创建。</p>
    </div>
  );
}
