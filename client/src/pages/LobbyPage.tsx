import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTheme } from "@/context/ThemeContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Grid3X3, Moon, Sun, Settings, Wifi, Bluetooth, Dumbbell, Trophy, Plus } from "lucide-react";

export default function LobbyPage() {
  const [, navigate] = useLocation();
  const { user, signOut } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const handleStartOnlineGame = () => {
    // Set online mode and navigate
    navigate("/game-setup?mode=online");
  };

  const handleStartBluetoothGame = () => {
    // Set bluetooth mode and navigate
    navigate("/game-setup?mode=bluetooth");
  };

  const handleStartPracticeGame = () => {
    // Set practice mode and navigate
    navigate("/game-setup?mode=practice");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                <Grid3X3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">BINGO</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400" data-testid="text-welcome">
                  Welcome, {user?.displayName || "Player"}!
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={toggleTheme}
                variant="ghost"
                size="sm"
                className="p-2 rounded-xl"
                data-testid="button-toggle-theme"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
              <Button
                onClick={signOut}
                variant="ghost"
                size="sm"
                className="p-2 rounded-xl"
                data-testid="button-settings"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Player Stats Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Your Stats</h2>
              <div className="flex items-center space-x-2">
                <Trophy className="h-4 w-4 text-warning" />
                <span className="text-sm font-semibold text-gray-600 dark:text-gray-400" data-testid="text-user-level">
                  Level {user?.level || 1}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-user-wins">
                  {user?.totalWins || 0}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Wins</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-secondary" data-testid="text-user-high-score">
                  {user?.highScore || 0}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Best Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-success" data-testid="text-user-streak">
                  {user?.winStreak || 0}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">Win Streak</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Mode Selection */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Choose Game Mode</h2>
          
          <Button
            onClick={handleStartOnlineGame}
            className="w-full bg-primary hover:bg-primary/90 text-white p-6 rounded-3xl flex items-center space-x-4 transition-all duration-200 transform hover:scale-105 h-auto"
            data-testid="button-start-online-game"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Wifi className="h-6 w-6" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-bold">Online Multiplayer</h3>
              <p className="text-white/80 text-sm">Play with friends online</p>
            </div>
            <div className="ml-auto">→</div>
          </Button>

          <Button
            onClick={handleStartBluetoothGame}
            className="w-full bg-secondary hover:bg-secondary/90 text-white p-6 rounded-3xl flex items-center space-x-4 transition-all duration-200 transform hover:scale-105 h-auto"
            data-testid="button-start-bluetooth-game"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Bluetooth className="h-6 w-6" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-bold">Local Bluetooth</h3>
              <p className="text-white/80 text-sm">Play nearby without internet</p>
            </div>
            <div className="ml-auto">→</div>
          </Button>

          <Button
            onClick={handleStartPracticeGame}
            className="w-full bg-gray-600 hover:bg-gray-700 text-white p-6 rounded-3xl flex items-center space-x-4 transition-all duration-200 transform hover:scale-105 h-auto"
            data-testid="button-start-practice-game"
          >
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-lg font-bold">Practice Mode</h3>
              <p className="text-white/80 text-sm">Improve your skills</p>
            </div>
            <div className="ml-auto">→</div>
          </Button>
        </div>

        {/* Friends List */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Friends Online</h2>
              <Button
                variant="ghost"
                size="sm"
                className="text-primary font-semibold text-sm"
                data-testid="button-add-friend"
              >
                <Plus className="mr-1 h-4 w-4" />
                Add Friend
              </Button>
            </div>
            
            <div className="text-center py-8">
              <div className="text-gray-500 dark:text-gray-400 text-sm">
                No friends online right now
              </div>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Invite friends to play together!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
