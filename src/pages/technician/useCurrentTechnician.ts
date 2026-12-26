import { useAuthStore } from '@/stores/authStore';
import { useDataStore } from '@/stores/dataStore';

export function useCurrentTechnician() {
  const userId = useAuthStore(state => state.user?.id);
  return useDataStore(state => state.technicians.find(technician => technician.user_id === userId));
}
