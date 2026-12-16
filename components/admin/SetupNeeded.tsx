/** Shown on the admin until Supabase is configured (environment variables in .env.example). */
export function SetupNeeded() {
  return (
    <main className="a-auth">
      <section className="a-auth__card" aria-labelledby="setup-title">
        <img className="a-auth__logo" src="/assets/img/footer-logo.webp" alt="ASET College" width={120} height={40} />
        <h1 id="setup-title">Admin panel</h1>
        <p>The ASET College admin panel is being set up. Sign-in will open here once the database is connected.</p>
        <div className="a-auth__alt">
          <a href="https://asetcollege.ac.in">Go to asetcollege.ac.in</a>
        </div>
      </section>
    </main>
  );
}
