import BottomNavigation from '../BottomNavigation';

export default function BottomNavigationExample() {
  const handleNavigate = (path: string) => {
    console.log(`Navigate to: ${path}`);
  };

  return (
    <div className="h-20 relative">
      <BottomNavigation onNavigate={handleNavigate} />
    </div>
  );
}