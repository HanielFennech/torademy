import { SEFARIA_CONFIG } from './config';

let requestQueue = Promise.resolve();

export function queueRequest(fn) {
  const currentRequest = requestQueue.then(fn);
  requestQueue = currentRequest.catch(() => {}).then(() => 
    new Promise(resolve => setTimeout(resolve, SEFARIA_CONFIG.RATE_LIMIT_DELAY))
  );
  return currentRequest;
}