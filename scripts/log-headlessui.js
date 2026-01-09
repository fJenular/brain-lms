const ui = require('@headlessui/react');
console.log('keys', Object.keys(ui));
console.log('Dialog type', typeof ui.Dialog);
console.log('Dialog.Overlay', ui.Dialog && ui.Dialog.Overlay ? 'present' : 'absent');
console.log('Dialog.Panel', ui.Dialog && ui.Dialog.Panel ? 'present' : 'absent');
console.log('Dialog.Title', ui.Dialog && ui.Dialog.Title ? 'present' : 'absent');
