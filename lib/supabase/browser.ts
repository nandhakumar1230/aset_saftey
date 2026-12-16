"use client";

/**
 * Drop-in client for browser components (LoginForm, SetPasswordForm, uploadFile).
 * Emulates the auth and storage signatures expected by existing components,
 * completely decoupled from Supabase and powered by our MySQL backend.
 */
export const createClient = () => ({
  auth: {
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const res = await fetch("/api/admin/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        const json = await res.json();
        return json;
      } catch (err) {
        return {
          data: null,
          error: {
            message: err instanceof Error ? err.message : "Failed to connect to authentication server",
          },
        };
      }
    },

    async updateUser(payload: { password?: string; data?: Record<string, unknown> }) {
      try {
        const res = await fetch("/api/admin/auth/update-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        return json;
      } catch (err) {
        return {
          data: null,
          error: {
            message: err instanceof Error ? err.message : "Failed to update profile",
          },
        };
      }
    },
  },

  storage: {
    from(bucket: string) {
      return {
        async upload(
          path: string,
          file: File,
          _options?: { contentType?: string; cacheControl?: string; upsert?: boolean },
        ) {
          try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("path", path);
            formData.append("bucket", bucket);

            const res = await fetch("/api/admin/media/upload", {
              method: "POST",
              body: formData,
            });
            const json = await res.json();
            return json;
          } catch (err) {
            return {
              data: null,
              error: {
                message: err instanceof Error ? err.message : "Failed to upload file",
              },
            };
          }
        },
      };
    },
  },
});
