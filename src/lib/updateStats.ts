export async function updateStats(type: 'word' | 'kanji' | 'grammar' | 'points', count: number = 1) {
  try {
    const userData = localStorage.getItem('user');
    if (!userData) return;

    const user = JSON.parse(userData);
    
    const response = await fetch('/api/stats', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': user.email,
      },
      body: JSON.stringify({ type, count }),
    });

    if (response.ok) {
      const updatedStats = await response.json();
      user.stats = updatedStats;
      localStorage.setItem('user', JSON.stringify(user));
      return updatedStats;
    }
  } catch (error) {
    console.error('Error updating stats:', error);
  }
}
