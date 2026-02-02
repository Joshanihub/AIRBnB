const addonController = require('./src/controllers/addon.controller.ts');

console.log('addonController:', typeof addonController);
console.log('getAddOns:', typeof addonController.getAddOns);
console.log('Available methods:', Object.keys(addonController));