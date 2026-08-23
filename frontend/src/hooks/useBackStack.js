import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Tracks an in-app navigation history stack so every page can offer a
 * reliable "back" button, independent of (but compatible with) the
 * browser's own back button.
 */
export default function useBackStack() {
  const location = useLocation();
  const navigate = useNavigate();
  const [stack, setStack] = useState([]);
  const isBackAction = useRef(false);
  const prevPath = useRef(location.pathname);

  useEffect(() => {
    if (isBackAction.current) {
      isBackAction.current = false;
    } else if (prevPath.current !== location.pathname) {
      setStack((s) => [...s, prevPath.current]);
    }
    prevPath.current = location.pathname;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  function goBack() {
    setStack((s) => {
      if (s.length === 0) return s;
      const next = s.slice(0, -1);
      const prev = s[s.length - 1];
      isBackAction.current = true;
      navigate(prev);
      return next;
    });
  }

  return { goBack, canGoBack: stack.length > 0 };
}
