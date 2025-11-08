import { FormsPage } from './pages/FormsPage';

function App() {
  const demoOrganizationId = 'demo-org-123';
  const demoUserId = 'demo-user-123';

  return <FormsPage organizationId={demoOrganizationId} userId={demoUserId} />;
}

export default App;
