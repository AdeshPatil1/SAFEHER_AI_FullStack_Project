package com.safeher.model;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="users", indexes=@Index(name="idx_users_email", columnList="email", unique=true))
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false,length=100) private String fullName;
 @Column(nullable=false,length=190,unique=true) private String email;
 @Column(nullable=false,length=100) private String passwordHash;
 private Instant createdAt=Instant.now();
 public Long getId(){return id;} public String getFullName(){return fullName;} public void setFullName(String v){fullName=v;}
 public String getEmail(){return email;} public void setEmail(String v){email=v;} public String getPasswordHash(){return passwordHash;} public void setPasswordHash(String v){passwordHash=v;}
 public Instant getCreatedAt(){return createdAt;}
}
