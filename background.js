'use strict';
let busy = false;
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type !== 'capture') return;
  (async () => {
    if (!sender.tab || !sender.url?.startsWith('https://play.google.com/console/')) throw Error('Недопустимая страница');
    if (busy) throw Error('Захват уже выполняется');
    busy = true;
    try {
      const [active] = await chrome.tabs.query({active: true, windowId: sender.tab.windowId});
      if (active?.id !== sender.tab.id) throw Error('Вернитесь на вкладку с отзывом');
      const data = await chrome.tabs.captureVisibleTab(sender.tab.windowId, {format: 'png'});
      const [after] = await chrome.tabs.query({active: true, windowId: sender.tab.windowId});
      if (after?.id !== sender.tab.id) throw Error('Вкладка изменилась во время захвата');
      return {data};
    } finally { busy = false; }
  })().then(reply, error => reply({error: error.message}));
  return true;
});
