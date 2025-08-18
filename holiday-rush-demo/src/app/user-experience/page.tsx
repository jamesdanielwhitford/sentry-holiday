import UserExperienceDemo from '@/components/UserExperienceDemo';

export default function UserExperiencePage() {
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <UserExperienceDemo />
    </div>
  );
}

export const metadata = {
  title: 'User Experience Issues Demo - Holiday Rush',
  description: 'Test user experience issues that Session Replay captures during holiday ecommerce traffic',
};