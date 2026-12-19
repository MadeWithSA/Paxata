import { useI18n } from '../i18n/index.jsx';
import { Link } from '../router.jsx';
import { PageHead } from '../components/ui.jsx';

export default function NotFound() {
  const { t } = useI18n();
  return (
    <>
      <PageHead k="notfound" />
      <section className="sec"><p className="lead">{t('notfound.p')}</p><p style={{ marginTop: 24 }}><Link className="btn pri" to="" style={{ display: 'inline-flex' }}>{t('notfound.btn')}</Link></p></section>
    </>
  );
}
