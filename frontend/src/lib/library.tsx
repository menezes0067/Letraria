import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import * as api from "../services/api";
import type {
  ActivityEntry,
  BookInput,
  NewLoanInput,
  NewUserInput,
} from "../services/api";
import type { Book, Loan, User } from "../types";
import { isOverdue } from "./dates";

interface LibraryContextValue {
  currentUser: User | null;
  loading: boolean;
  loadError: string | null;

  books: Book[];
  users: User[];
  loans: Loan[];
  activity: ActivityEntry[];

  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;

  addBook: (input: BookInput) => Promise<void>;
  updateBook: (id: string, input: BookInput) => Promise<void>;
  removeBook: (id: string) => Promise<void>;

  addUser: (input: NewUserInput) => Promise<void>;
  addLoan: (input: NewLoanInput) => Promise<void>;
  borrowSelf: (bookId: string) => Promise<Loan>;
  returnLoan: (loanId: string, actualDate: string) => Promise<void>;

  bookById: (id: string) => Book | undefined;
  userById: (id: string) => User | undefined;
  activeLoans: Loan[];
  overdueLoans: Loan[];
}

const SESSION_KEY = "letraria.session";

function loadSession(): User | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<User>;
    if (typeof parsed.id !== "string" || !parsed.id) return null;
    return parsed as User;
  } catch {
    return null;
  }
}

function saveSession(user: User) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Não foi possível concluir a operação.";
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(loadSession);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [books, setBooks] = useState<Book[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);

  const loadAll = useCallback(async () => {
    await api.ensureSeedData();
    const [b, u, l, a] = await Promise.all([
      api.fetchBooks(),
      api.fetchUsers(),
      api.fetchLoans(),
      api.fetchActivity(),
    ]);
    return { b, u, l, a };
  }, []);

  const refreshAll = useCallback(async () => {
    const data = await loadAll();
    setBooks(data.b);
    setUsers(data.u);
    setLoans(data.l);
    setActivity(data.a);
  }, [loadAll]);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        const data = await loadAll();
        if (!mounted) return;
        setBooks(data.b);
        setUsers(data.u);
        setLoans(data.l);
        setActivity(data.a);

        const stored = loadSession();
        if (stored && !data.u.some((usr) => usr.id === stored.id)) {
          clearSession();
          setCurrentUser(null);
        }
      } catch (error) {
        if (mounted) setLoadError(errorMessage(error));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [loadAll]);

  const signIn = useCallback(async (email: string, password: string) => {
    const user = await api.signIn(email, password);
    saveSession(user);
    setCurrentUser(user);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setCurrentUser(null);
  }, []);

  const addBook = useCallback(
    async (input: BookInput) => {
      await api.createBook(input, currentUser?.id ?? null);
      await refreshAll();
    },
    [currentUser, refreshAll],
  );

  const updateBook = useCallback(
    async (id: string, input: BookInput) => {
      await api.updateBook(id, input, currentUser?.id ?? null);
      await refreshAll();
    },
    [currentUser, refreshAll],
  );

  const removeBook = useCallback(
    async (id: string) => {
      await api.removeBook(id, currentUser?.id ?? null);
      await refreshAll();
    },
    [currentUser, refreshAll],
  );

  const addUser = useCallback(
    async (input: NewUserInput) => {
      await api.createUser(input);
      await refreshAll();
    },
    [refreshAll],
  );

  const addLoan = useCallback(
    async (input: NewLoanInput) => {
      await api.createLoan(input, currentUser?.id ?? null);
      await refreshAll();
    },
    [currentUser, refreshAll],
  );

  const borrowSelf = useCallback(
    async (bookId: string) => {
      if (!currentUser) {
        throw new Error("Entre com sua carteirinha para retirar um volume.");
      }
      const created = await api.borrowSelf(currentUser.id, bookId);
      await refreshAll();
      return created;
    },
    [currentUser, refreshAll],
  );

  const returnLoan = useCallback(
    async (loanId: string, actualDate: string) => {
      await api.returnLoan(loanId, actualDate, currentUser?.id ?? null);
      await refreshAll();
    },
    [currentUser, refreshAll],
  );

  const bookById = useCallback(
    (id: string) => books.find((b) => b.id === id),
    [books],
  );
  const userById = useCallback(
    (id: string) => users.find((u) => u.id === id),
    [users],
  );

  const activeLoans = useMemo(
    () => loans.filter((l) => l.actualReturnDate === null),
    [loans],
  );
  const overdueLoans = useMemo(
    () => activeLoans.filter((l) => isOverdue(l.expectedReturnDate)),
    [activeLoans],
  );

  const value: LibraryContextValue = {
    currentUser,
    loading,
    loadError,
    books,
    users,
    loans,
    activity,
    signIn,
    signOut,
    addBook,
    updateBook,
    removeBook,
    addUser,
    addLoan,
    borrowSelf,
    returnLoan,
    bookById,
    userById,
    activeLoans,
    overdueLoans,
  };

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary deve ser usado dentro de LibraryProvider.");
  return ctx;
}
