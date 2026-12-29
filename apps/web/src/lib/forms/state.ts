import type { TaskInput } from '@/lib/mock/type';

export interface LoginState {
  error: string | null;
  fieldErrors: {
    email?: string;
    password?: string;
  };
  values: {
    email: string;
  };
}

export const initialLoginState: LoginState = {
  error: null,
  fieldErrors: {},
  values: {
    email: '',
  },
};

export interface RegisterState {
  error: string | null;
  fieldErrors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
  };
  values: {
    email: string;
  };
}

export const initialRegisterState: RegisterState = {
  error: null,
  fieldErrors: {},
  values: {
    email: '',
  },
};

export interface TaskFormState {
  error: string | null;
  fieldErrors: Partial<Record<keyof TaskInput, string>>;
  values: TaskInput;
}

export const emptyTaskInput: TaskInput = {
  title: '',
  description: null,
  status: 'todo',
  priority: 'medium',
  dueDate: null,
};
