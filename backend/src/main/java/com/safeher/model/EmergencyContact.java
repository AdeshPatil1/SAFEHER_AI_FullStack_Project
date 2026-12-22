package com.safeher.model;
import jakarta.persistence.*;
@Entity @Table(name="emergency_contacts", indexes=@Index(name="idx_contact_user",columnList="user_id"))
public class EmergencyContact {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(name="user_id",nullable=false) private Long userId;
 @Column(nullable=false,length=80) private String contactName;
 @Column(nullable=false,length=24) private String phoneNumber;
 @Column(length=190) private String emailAddress;
 public Long getId(){return id;} public Long getUserId(){return userId;} public void setUserId(Long v){userId=v;}
 public String getContactName(){return contactName;} public void setContactName(String v){contactName=v;}
 public String getPhoneNumber(){return phoneNumber;} public void setPhoneNumber(String v){phoneNumber=v;}
 public String getEmailAddress(){return emailAddress;} public void setEmailAddress(String v){emailAddress=v;}
}
