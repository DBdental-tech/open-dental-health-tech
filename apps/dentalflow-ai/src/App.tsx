import { useEffect, useRef, useState } from 'react';
import { AppointmentForm } from './components/AppointmentForm';
import { FaqForm, type FaqDraft } from './components/FaqForm';
import { Layout } from './components/Layout';
import { ToastProvider } from './components/Toast';
import { m } from './i18n';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { AssistantPage, type ChatMessage } from './pages/AssistantPage';
import { DashboardPage } from './pages/DashboardPage';
import { FaqsPage } from './pages/FaqsPage';
import { SettingsPage } from './pages/SettingsPage';
import { useRoute } from './router';

export function App() {
  const route = useRoute();
  // Kept in memory so it survives moving between screens, but never saved.
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [requestingAppointment, setRequestingAppointment] = useState(false);
  const [faqDraft, setFaqDraft] = useState<FaqDraft | null>(null);
  const main = useRef<HTMLElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    document.title = `${m[route].title} · DentalFlow AI`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // Tell keyboard and screen-reader users that the screen has changed.
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [route]);

  const openAppointmentForm = () => setRequestingAppointment(true);

  return (
    <ToastProvider>
      <Layout route={route} mainRef={main}>
        {route === 'dashboard' && <DashboardPage onAnswer={setFaqDraft} />}
        {route === 'assistant' && (
          <AssistantPage messages={chat} setMessages={setChat} onRequestAppointment={openAppointmentForm} />
        )}
        {route === 'appointments' && <AppointmentsPage onNew={openAppointmentForm} />}
        {route === 'faqs' && <FaqsPage onEdit={setFaqDraft} />}
        {route === 'settings' && <SettingsPage />}
      </Layout>
      {requestingAppointment && <AppointmentForm onClose={() => setRequestingAppointment(false)} />}
      {faqDraft && <FaqForm draft={faqDraft} onClose={() => setFaqDraft(null)} />}
    </ToastProvider>
  );
}
