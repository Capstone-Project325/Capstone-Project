import { useRouter } from 'expo-router';
import ChatbotScreen from '@/components/ChatbotScreen';

export default function ChatbotPage() {
  const router = useRouter();

  const handleNavigate = (destination: string) => {
    switch (destination) {
      case 'home':
      case 'order':
        router.push('/');
        break;

      case 'checkout':
        router.push('/checkout');
        break;

      case 'rewards':
        router.push('/rewards');
        break;

      case 'profile':
        router.push('/profile');
        break;

      case 'chatbot':
        router.push('/chatbot');
        break;
    }
  };

  return (
    <ChatbotScreen
      onBack={() => router.push('/')}
      onNavigate={handleNavigate}
    />
  );
}