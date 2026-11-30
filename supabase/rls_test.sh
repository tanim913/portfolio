#!/usr/bin/env bash
# Checks the live RLS rules with the public key, the same access any visitor has.
# Insert probes use invalid values on purpose: a check-constraint error (400) proves the insert was
# allowed through RLS and grants without leaving a row behind, so running it changes no data.
set -u
U=https://rooqarrrmuuqkiuqhpsc.supabase.co/rest/v1
K=sb_publishable_m_PQgwm17KpNiG27gk0k4g_8po2v4PM
fail=0
t() { # t <expected-code> <label> curl-args...
  local want=$1 label=$2; shift 2
  local got; got=$(curl -s -o /dev/null -w "%{http_code}" -H "apikey: $K" -H "Content-Type: application/json" -H "Prefer: return=minimal" "$@")
  if [[ $got == "$want" ]]; then echo "ok   $label ($got)"; else echo "FAIL $label (want $want, got $got)"; fail=1; fi
}
t 400 "visitor can send a message (bad email hits the check)" -X POST $U/messages -d '{"name":"t","email":"nope","body":"0123456789"}'
t 401 "visitor cannot read messages" $U/messages?select=id
t 400 "visitor can sign the guestbook (short body hits the check)" -X POST $U/signals -d '{"name":"t","body":"x"}'
t 401 "visitor cannot self-approve a signal" -X POST $U/signals -d '{"name":"t","body":"hello","approved":true}'
t 200 "visitor reads approved signals" "$U/signals?select=name,body&approved=eq.true"
t 401 "visitor cannot approve via update" -X PATCH "$U/signals?id=gt.0" -d '{"approved":true}'
t 200 "hit() ignores a path that is not a real page shape" -X POST $U/rpc/hit -d '{"p":"<x>"}'
t 400 "email with injected mailto fields is refused" -X POST $U/messages -d '{"name":"t","email":"a@b.co?subject=x","body":"0123456789"}'
t 401 "visitor cannot set the visitor hash" -X POST $U/signals -d '{"name":"t","body":"hello","src":"forged"}'
t 406 "private schema is not exposed" -H "Accept-Profile: private" "$U/salt?select=*"
t 401 "visitor cannot write views directly" -X POST $U/views -d '{"path":"/x","n":9}'
t 200 "visitor reads site_content" "$U/site_content?select=key,value"
t 401 "visitor cannot edit site_content" -X PATCH "$U/site_content?key=eq.now" -d '{"value":"x"}'
t 404 "throttle() is not callable" -X POST $U/rpc/throttle -d '{}'
t 401 "visitor cannot delete messages" -X DELETE "$U/messages?id=gt.0"
t 401 "visitor cannot delete signals" -X DELETE "$U/signals?id=gt.0"
t 401 "visitor cannot mark messages read" -X PATCH "$U/messages?id=gt.0" -d '{"read":true}'
t 401 "visitor cannot call is_owner as anon" -X POST $U/rpc/is_owner -d '{}'
# Auth: sign-ups are off, so a stranger gets no account (no email is sent; the request is refused).
A=https://rooqarrrmuuqkiuqhpsc.supabase.co/auth/v1
t 422 "stranger cannot get a sign-in link" -X POST $A/otp -d '{"email":"stranger@example.com","create_user":true}'
t 422 "stranger cannot sign up with a password" -X POST $A/signup -d '{"email":"stranger@example.com","password":"Not-a-real-pass-123"}'
exit $fail
