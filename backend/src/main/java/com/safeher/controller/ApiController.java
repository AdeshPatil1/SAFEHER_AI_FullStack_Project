package com.safeher.controller;

import com.safeher.dto.*;
import com.safeher.model.*;
import com.safeher.repo.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@RestController @RequestMapping("/api")
@CrossOrigin(origins={"http://localhost:5173","capacitor://localhost","http://localhost"})
public class ApiController {
 private final UserRepository users; private final ContactRepository contacts; private final PasswordEncoder encoder; private final JavaMailSender mail;
 private final Map<String,Long> devSessions=new ConcurrentHashMap<>();
 public ApiController(UserRepository u,ContactRepository c,PasswordEncoder e,JavaMailSender m){users=u;contacts=c;encoder=e;mail=m;}

 @GetMapping("/health") public Map<String,Object> health(){return Map.of("status","UP","service","SAFEHER API","time",Instant.now().toString());}

 @PostMapping("/auth/register") public ResponseEntity<?> register(@Valid @RequestBody AuthRequest r){
  if(r.fullName()==null || r.fullName().isBlank()) return ResponseEntity.badRequest().body(Map.of("message","Full name is required"));
  if(users.findByEmailIgnoreCase(r.email()).isPresent()) return ResponseEntity.status(409).body(Map.of("message","Email already registered"));
  AppUser u=new AppUser();u.setFullName(r.fullName().trim());u.setEmail(r.email().trim().toLowerCase());u.setPasswordHash(encoder.encode(r.password()));users.save(u);
  return ResponseEntity.status(201).body(Map.of("message","Account created","userId",u.getId()));
 }

 @PostMapping("/auth/login") public ResponseEntity<?> login(@Valid @RequestBody AuthRequest r){
  AppUser u=users.findByEmailIgnoreCase(r.email()).orElse(null);
  if(u==null || !encoder.matches(r.password(),u.getPasswordHash())) return ResponseEntity.status(401).body(Map.of("message","Invalid email or password"));
  // Development-only token store. Replace with Spring Security JWT/session before deployment.
  String token=UUID.randomUUID().toString();devSessions.put(token,u.getId());
  return ResponseEntity.ok(Map.of("token",token,"userId",u.getId(),"fullName",u.getFullName(),"email",u.getEmail()));
 }

 @GetMapping("/contacts") public ResponseEntity<?> listContacts(@RequestHeader(value="Authorization",required=false) String auth){
  Long id=userId(auth); if(id==null)return unauthorized(); return ResponseEntity.ok(contacts.findAllByUserId(id));
 }
 @PostMapping("/contacts") public ResponseEntity<?> addContact(@RequestHeader(value="Authorization",required=false) String auth,@Valid @RequestBody ContactRequest r){
  Long id=userId(auth);if(id==null)return unauthorized();
  EmergencyContact c=new EmergencyContact();c.setUserId(id);c.setContactName(r.contactName().trim());c.setPhoneNumber(r.phoneNumber().trim());c.setEmailAddress(r.emailAddress());return ResponseEntity.status(201).body(contacts.save(c));
 }
 @DeleteMapping("/contacts/{contactId}") public ResponseEntity<?> deleteContact(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable Long contactId){
  Long id=userId(auth);if(id==null)return unauthorized();
  EmergencyContact c=contacts.findById(contactId).orElse(null);if(c==null||!c.getUserId().equals(id))return ResponseEntity.notFound().build();
  contacts.delete(c);return ResponseEntity.noContent().build();
 }

 @PostMapping("/alerts/email") public ResponseEntity<?> emailAlert(@Valid @RequestBody AlertRequest r){
  long age=System.currentTimeMillis()-r.timestamp();
  if(age<0 || age>30000) return ResponseEntity.badRequest().body(Map.of("message","Location timestamp is stale or invalid; alert email was not sent."));
  try {
   SimpleMailMessage msg=new SimpleMailMessage();
   msg.setTo(System.getenv().getOrDefault("SAFEHER_ALERT_RECIPIENT","aadeshpatil024@gmail.com"));
   msg.setSubject("SAFEHER EMERGENCY ALERT");
   msg.setText("Emergency alert received from SAFEHER prototype.\nTrigger: "+r.triggerMethod()+"\nLatitude: "+r.latitude()+"\nLongitude: "+r.longitude()+"\nAccuracy: "+r.accuracy()+" metres\nLocation time: "+Instant.ofEpochMilli(r.timestamp())+"\nMap: "+r.mapsUrl()+"\n\nPlease contact the sender. This message does not contact emergency services.");
   mail.send(msg);
   return ResponseEntity.accepted().body(Map.of("status","EMAIL_SUBMITTED_TO_SMTP","message","SMTP accepted the send request; recipient delivery/read is not confirmed."));
  } catch(Exception ex) { return ResponseEntity.status(502).body(Map.of("status","EMAIL_FAILED","message","Email service could not accept the request. Check server mail configuration.")); }
 }
 private Long userId(String h){if(h==null||!h.startsWith("Bearer "))return null;return devSessions.get(h.substring(7).trim());}
 private ResponseEntity<?> unauthorized(){return ResponseEntity.status(401).body(Map.of("message","Login required"));}
}
