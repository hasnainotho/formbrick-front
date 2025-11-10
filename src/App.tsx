import { FormsPage } from './pages/FormsPage';

function App() {
  const demoOrganizationId = 'demo-org-123';
  const demoUserId = '12345';
  const demoUserEmail = 'demouser@yopmail.com'

  return <FormsPage organizationId={demoOrganizationId} userId={demoUserId} userEmail={demoUserEmail} />;
}

export default App;
