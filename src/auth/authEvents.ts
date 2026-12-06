type Listener = () => void;

const listeners = new Set<Listener>();
export const authEvents = {
  onExpired(listener: Listener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  emitExpired(): void {
    listeners.forEach((listener) => listener());
  },
};
