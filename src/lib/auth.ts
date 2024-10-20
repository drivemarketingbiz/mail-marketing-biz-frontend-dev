import { setCookie, deleteCookie } from 'cookies-next';

export const setAuthToken = (token: string) => {
   setCookie('authToken', token, {
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
   });
};

export const removeAuthToken = () => {
   deleteCookie('authToken');
};