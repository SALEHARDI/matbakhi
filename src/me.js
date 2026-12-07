export const onRequestGet = ({ env, data }) =>
  new Response(JSON.stringify({ email: data.user, ai: !!env.AI }), { headers: { "content-type": "application/json; charset=utf-8" } });
