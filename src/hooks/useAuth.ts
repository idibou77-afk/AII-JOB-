import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import api from "../lib/axios";
import { useAuthStore, UserRole } from "../store/useAuthStore";

// Утилита барои хондани маълумот аз дохили JWT Token
function parseJwt(token: string) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export const useLoginMutation = () => {
  const router = useRouter();
  const { setToken, setRefreshToken, setUser } = useAuthStore((state) => state);

  return useMutation({
    mutationFn: async (payload: unknown) => {
      const response = await api.post("/Auth/login", payload);
      // Тибқи ТЗ ва Backend, ҷавоб эҳтимол дохили response.data ё response.data.data ҷойгир аст
      return response.data;
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: any) => {
      // Backend одатан { statusCode: 200, data: { token, refreshToken } } бармегардонад
      const token = res?.data?.token || res?.token;
      const refreshToken = res?.data?.refreshToken || res?.refreshToken;

      if (token) {
        setToken(token);

        // Экстракт кардани User Role аз JWT
        const decoded = parseJwt(token);
        if (decoded) {
          // Номи claimҳо вобаста ба ASP.NET Core метавонад фарқ кунад
          const role =
            decoded[
              "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
            ] ||
            decoded.role ||
            "Candidate";

          const id =
            decoded[
              "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"
            ] ||
            decoded.nameid ||
            decoded.sub;

          const email =
            decoded[
              "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"
            ] || decoded.email;

          const fullName = decoded.fullName || decoded.name || email;

          setUser({
            id: Number(id),
            email,
            fullName,
            role: role as UserRole,
          });
        }
      }

      if (refreshToken) {
        setRefreshToken(refreshToken);
      }

      router.push("/");
    },
  });
};

export const useRegisterMutation = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: async (payload: unknown) => {
      const response = await api.post("/Auth/register", payload);
      return response.data;
    },
    onSuccess: () => {
      router.push("/auth/login");
    },
  });
};
