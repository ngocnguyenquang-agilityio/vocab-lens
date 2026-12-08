import { handleLookupRequest } from '../lib/handleLookup';
import { isLookupRequest } from '../lib/messages';
import { dictionaryApiProvider } from '../providers/dictionaryApi';

export default defineBackground(() => {
  // The single place the provider is chosen; issue #3 swaps in a provider chain.
  const provider = dictionaryApiProvider;

  browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    // The listener must decide synchronously whether it will reply, so
    // non-lookup messages are filtered before the async handler runs.
    if (!isLookupRequest(message)) return false;
    handleLookupRequest(message, provider)
      .then((result) => sendResponse(result ?? { status: 'error' }))
      .catch(() => sendResponse({ status: 'error' }));
    // Returning true keeps the channel open for the async reply.
    return true;
  });
});
