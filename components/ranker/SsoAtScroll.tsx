/* Google One Tap (SSO) on ranker pages, same rule as the article page (pages/[slug]):
   ask once the reader passes 10% of the page. Must render inside <UserProvider>, which
   loads the GSI client, honours the dismiss cooldown and skips signed-in readers. */

import { useEffect, useRef } from "react";
import { useUserContext } from "../../utilities/contexts/UserProvider";

const SSO_AT_PERCENT = 10;

export default function SsoAtScroll() {
  const userContext = useUserContext();
  const showLogin = useRef<() => void>(() => {});
  showLogin.current = userContext?.showLogin ?? (() => {});

  useEffect(() => {
    let fired = false;
    let pending = false;
    const update = () => {
      if (fired) return;
      const maxScroll = document.body.scrollHeight - document.documentElement.clientHeight;
      const percent = maxScroll <= 0 ? 0 : ((window.scrollY || 0) * 100) / maxScroll;
      if (percent >= SSO_AT_PERCENT) {
        fired = true;
        showLogin.current();
        window.removeEventListener("scroll", onScroll);
      }
    };
    const onScroll = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        update();
        pending = false;
      });
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
