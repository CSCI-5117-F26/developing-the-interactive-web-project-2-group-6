self.addEventListener('push', event=>{
 const {title,body,tag}=event.data.json();
 event.waitUntil(self.registration.showNotification(title,{body,tag}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(self.clients.openWindow('/todo'));
});
