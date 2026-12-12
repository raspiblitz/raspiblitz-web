import {
  ChevronLeftIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline";
import { Button, Card, Tabs } from "@heroui/react";
import { QRCodeSVG } from "qrcode.react";
import { useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { Headline } from "@/components/Headline";
import { Alert } from "@/components/Alert";
import { RealtimeContext } from "@/context/realtime-context";
import useClipboard from "@/hooks/use-clipboard";
import PageLoadingScreen from "@/layouts/PageLoadingScreen";
import type { ElectrsAdvancedStatus } from "@/models/advanced-app-status";
import { checkError } from "@/utils/checkError";
import { parseElectrsAdvancedStatus } from "@/utils/electrs-status";
import { instance } from "@/utils/interceptor";

function CopySnippet({ text }: { text: string }) {
  const { t } = useTranslation();
  const [copy, copied] = useClipboard(text);
  return (
    <div className="flex max-w-[80%] items-center gap-2 rounded-lg bg-accent px-3 py-2 text-white">
      <pre className="flex-1 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-sm">
        {text}
      </pre>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? t("wallet.copied") : t("wallet.copy_clipboard")}
        className="shrink-0 rounded p-1 hover:bg-white/20 transition-colors"
      >
        {copied ? (
          <ClipboardDocumentCheckIcon className="h-5 w-5" />
        ) : (
          <ClipboardDocumentIcon className="h-5 w-5" />
        )}
      </button>
    </div>
  );
}

const Electrs = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { appStatus } = useContext(RealtimeContext);
  const [isLoading, setIsLoading] = useState(true);
  const [electrsError, setElectrsError] = useState("");
  const [appData, setAppData] = useState<ElectrsAdvancedStatus | null>(null);
  const [QRAddressLocal, setQRAddressLocal] = useState<string | null>(null);
  const [QRAddressTor, setQRAddressTor] = useState<string | null>(null);

  useEffect(() => {
    if (!appData) {
      instance
        .get("apps/status_advanced/electrs")
        .then((resp) => {
          const status = parseElectrsAdvancedStatus(resp.data);
          if (!status) {
            // Shown as the generic unexpected-error message by checkError.
            throw new Error("Malformed electrs status response");
          }
          setAppData(status);
          if (status.TORaddress && status.portSSL) {
            setQRAddressTor(`${status.TORaddress}:${status.portSSL}:s`);
          }
          if (status.localIP && status.portSSL) {
            setQRAddressLocal(`${status.localIP}:${status.portSSL}:s`);
          }
          setIsLoading(false);
        })
        .catch((error) => {
          setElectrsError(checkError(error));
          setIsLoading(false);
        });
    }
  }, [appData]);

  if (electrsError) {
    return (
      <main className="page-container content-container flex flex-col gap-5 p-5">
        <Button onPress={() => navigate("/apps")} variant="primary">
          {t("navigation.back")}
        </Button>
        <div role="alert">
          <Alert color="danger">{electrsError}</Alert>
        </div>
      </main>
    );
  }

  if (isLoading || !appData || !appStatus) {
    return <PageLoadingScreen />;
  }

  const { TORaddress, portSSL, localIP, version, initialSyncDone } = appData;

  if (appStatus.data.find((app) => app.id === "electrs")?.installed === false) {
    navigate("/apps");
    return null;
  }

  return (
    <main className="page-container content-container flex w-full flex-col items-center bg-gray-700 text-white">
      {/* Back Button */}
      <section className="w-full px-5 py-9 text-gray-200">
        <Button onPress={() => navigate("/apps")} variant="primary">
          <span className="flex items-center gap-2">
            <ChevronLeftIcon className="inline-block h-5 w-5" />
            {t("navigation.back")}
          </span>
        </Button>
      </section>

      <Card className="bd-card w-full md:w-11/12">
        <Card.Header>
          <Headline as="h3" size="xl">
            Electrs Version <span className="font-bold">{version}</span>
          </Headline>
        </Card.Header>
        <Card.Content className="flex">
          {!initialSyncDone ? (
            <span>{t("appInfo.electrs.initialSync")}</span>
          ) : (
            <>
              <span className="mb-4">{t("appInfo.electrs.connectionInfo")}</span>
              <Tabs aria-label="Connection Options" className="justify-center">
                <Tabs.List>
                  <Tabs.Tab id="local">Local Connection</Tabs.Tab>
                  <Tabs.Tab id="tor">Tor</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel id="local">
                  <span>{t("appInfo.electrs.connectLocal")}: </span>
                  {QRAddressLocal ? (
                    <div className="mt-4 flex flex-col items-center justify-center gap-4">
                      <QRCodeSVG
                        value={QRAddressLocal}
                        size={256}
                        className="border-2 border-white"
                      />
                      <CopySnippet text={`${localIP}:${portSSL}:s`} />
                    </div>
                  ) : (
                    <span className="mt-4 text-center">{t("appInfo.electrs.not_available")}</span>
                  )}
                </Tabs.Panel>
                <Tabs.Panel id="tor">
                  <span>{t("appInfo.electrs.connectTor")}:</span>
                  {QRAddressTor ? (
                    <div className="mt-4 flex flex-col items-center justify-center gap-4">
                      <QRCodeSVG
                        value={QRAddressTor}
                        size={256}
                        className="border-2 border-white"
                      />
                      <CopySnippet text={`${TORaddress}:${portSSL}:s`} />
                    </div>
                  ) : (
                    <span className="mt-4 text-center">{t("appInfo.electrs.not_available")}</span>
                  )}
                </Tabs.Panel>
              </Tabs>
            </>
          )}
        </Card.Content>
      </Card>
    </main>
  );
};

export default Electrs;
