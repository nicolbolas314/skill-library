import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, Overlay } from "./ui";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    ("standalone" in navigator &&
      (navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
}

function isIos() {
  const ua = navigator.userAgent;
  const touchMac = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/.test(ua) || touchMac;
}

export function InstallButton() {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    setStandalone(isStandalone());
    setIos(isIos());
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => {
      setPrompt(null);
      setStandalone(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Download className="size-4" aria-hidden />
        {standalone ? "已安装" : "安装"}
      </Button>
      {open ? (
        <InstallDialog
          ios={ios}
          prompt={prompt}
          standalone={standalone}
          onClose={() => setOpen(false)}
          onInstalled={() => {
            setPrompt(null);
            setStandalone(true);
          }}
        />
      ) : null}
    </>
  );
}

function InstallDialog({
  ios,
  prompt,
  standalone,
  onClose,
  onInstalled,
}: {
  ios: boolean;
  prompt: InstallPrompt | null;
  standalone: boolean;
  onClose: () => void;
  onInstalled: () => void;
}) {
  return (
    <Overlay title="安装技能匣" onClose={onClose}>
      <p className="text-sm leading-relaxed text-muted">
        装到这台设备之后，从主屏幕打开就是技能匣，不必再从浏览器标签进去。还是只有你在用，技能继续同步到现在的
        GitHub 库。
      </p>
      {standalone ? (
        <p className="mt-4 rounded-xl bg-pine-soft px-3 py-2 text-sm leading-relaxed text-pine">
          已经在软件里打开。之后从主屏幕或程序坞进入即可。
        </p>
      ) : null}
      {prompt ? (
        <div className="mt-4">
          <Button
            variant="primary"
            onClick={() => {
              void prompt.prompt().then(async () => {
                const choice = await prompt.userChoice;
                if (choice.outcome === "accepted") onInstalled();
              });
            }}
          >
            安装到这台设备
          </Button>
        </div>
      ) : null}
      {!standalone && !prompt && ios ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-sm leading-relaxed text-ink">
            苹果手机不会弹出安装按钮。按说明把它添加到主屏幕。
          </p>
          <a
            className="inline-flex h-11 items-center justify-center rounded-xl border border-cinnabar bg-cinnabar px-3.5 text-sm font-medium text-cinnabar-ink"
            href="/?install=1&platform=ios"
          >
            查看添加步骤
          </a>
        </div>
      ) : null}
      {!standalone && !prompt && !ios ? (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-ink">
          <li>先发布这个软件。预览窗口里通常还不能安装。</li>
          <li>电脑：用浏览器菜单里的「安装应用」或「安装技能匣」。</li>
          <li>安卓：同样用浏览器菜单安装。</li>
          <li>苹果手机：点分享，再选「添加到主屏幕」。</li>
        </ol>
      ) : null}
    </Overlay>
  );
}
