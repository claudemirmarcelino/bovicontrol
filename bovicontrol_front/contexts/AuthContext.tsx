import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, ApiError, AuthResult, User } from '@/services/api';
import { readToken, writeToken } from '@/services/sessionStorage';

type AuthContextValue = {
  user: User|null;
  loading: boolean;
  login: (username:string,password:string)=>Promise<void>;
  register: (nome:string,username:string,email:string,password:string)=>Promise<void>;
  logout: ()=>Promise<void>;
  request: <T>(path:string,options?:RequestInit)=>Promise<T>;
};
const AuthContext = createContext<AuthContextValue|null>(null);

export function AuthProvider({children}:{children:ReactNode}) {
  const [session,setSession] = useState<{token:string;user:User}|null>(null);
  const [loading,setLoading] = useState(true);
  const clearSession = useCallback(async () => {
    await writeToken(null).catch(()=>{});
    setSession(null);
  },[]);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try {
        const token=await readToken();
        if(!token) return;
        const user=await apiRequest<User>('/auth/me',{},token);
        if(active) setSession({token,user});
      } catch(e) {
        if(e instanceof ApiError && e.status===401) await writeToken(null).catch(()=>{});
      } finally { if(active) setLoading(false); }
    })();
    return ()=>{active=false;};
  },[]);
  const acceptSession = useCallback(async (result:AuthResult)=>{
    if(!result?.token||!result.user) throw new Error('Resposta de autenticação inválida.');
    await writeToken(result.token);
    setSession({token:result.token,user:result.user});
  },[]);
  const login=useCallback(async(username:string,password:string)=>{
    await acceptSession(await apiRequest<AuthResult>('/auth/login',{method:'POST',body:JSON.stringify({username,password})}));
  },[acceptSession]);
  const register=useCallback(async(nome:string,username:string,email:string,password:string)=>{
    await acceptSession(await apiRequest<AuthResult>('/auth/register',{method:'POST',body:JSON.stringify({nome,username,email,password})}));
  },[acceptSession]);
  const request=useCallback(async <T,>(path:string,options:RequestInit={}):Promise<T>=>{
    if(!session) throw new ApiError(401,'Entre na sua conta.');
    try { return await apiRequest<T>(path,options,session.token); }
    catch(e) { if(e instanceof ApiError&&e.status===401) await clearSession(); throw e; }
  },[session,clearSession]);
  const logout=useCallback(async()=>{
    if(session) {
      try { await apiRequest<void>('/auth/logout',{method:'POST'},session.token); }
      catch(e) { if(!(e instanceof ApiError&&e.status===401)) throw e; }
    }
    await clearSession();
  },[session,clearSession]);
  const value=useMemo(()=>({user:session?.user??null,loading,login,register,logout,request}),[session,loading,login,register,logout,request]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider ausente');return value;}
