// /live on the site: hands everything to the one counter (counter.js).
export const onRequest = ({ request, env }) => env.PLAYERS.getByName('hyderabad').fetch(request)
