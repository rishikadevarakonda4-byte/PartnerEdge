import { 
  contacts, 
  deals, 
  activities,
  events,
  type Contact, 
  type InsertContact, 
  type Deal, 
  type InsertDeal, 
  type Activity, 
  type InsertActivity,
  type Event,
  type InsertEvent
} from "@shared/schema";

import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Contacts
  getContacts(): Promise<Contact[]>;
  getContact(id: number): Promise<Contact | undefined>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contact: Partial<InsertContact>): Promise<Contact | undefined>;
  deleteContact(id: number): Promise<boolean>;
  
  // Deals
  getDeals(): Promise<Deal[]>;
  getDeal(id: number): Promise<Deal | undefined>;
  createDeal(deal: InsertDeal): Promise<Deal>;
  updateDeal(id: number, deal: Partial<InsertDeal>): Promise<Deal | undefined>;
  deleteDeal(id: number): Promise<boolean>;
  
  // Activities
  getActivities(): Promise<Activity[]>;
  getActivitiesByContact(contactId: number): Promise<Activity[]>;
  getActivitiesByDeal(dealId: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  
  // Analytics
  getMetrics(): Promise<{
    totalContacts: number;
    activeDeals: number;
    revenue: number;
    conversionRate: number;
  }>;
  
  // Events
  getEvents(): Promise<Event[]>;
  getEvent(id: number): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: number, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getContacts(): Promise<Contact[]> {
    return await db.select().from(contacts).orderBy(contacts.createdAt);
  }

  async getContact(id: number): Promise<Contact | undefined> {
    const [contact] = await db.select().from(contacts).where(eq(contacts.id, id));
    return contact || undefined;
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const [contact] = await db
      .insert(contacts)
      .values(insertContact)
      .returning();
    return contact;
  }

  async updateContact(id: number, updates: Partial<InsertContact>): Promise<Contact | undefined> {
    const [contact] = await db
      .update(contacts)
      .set(updates)
      .where(eq(contacts.id, id))
      .returning();
    return contact || undefined;
  }

  async deleteContact(id: number): Promise<boolean> {
    const result = await db.delete(contacts).where(eq(contacts.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getDeals(): Promise<Deal[]> {
    return await db.select().from(deals).orderBy(deals.createdAt);
  }

  async getDeal(id: number): Promise<Deal | undefined> {
    const [deal] = await db.select().from(deals).where(eq(deals.id, id));
    return deal || undefined;
  }

  async createDeal(insertDeal: InsertDeal): Promise<Deal> {
    const [deal] = await db
      .insert(deals)
      .values(insertDeal)
      .returning();
    return deal;
  }

  async updateDeal(id: number, updates: Partial<InsertDeal>): Promise<Deal | undefined> {
    const [deal] = await db
      .update(deals)
      .set(updates)
      .where(eq(deals.id, id))
      .returning();
    return deal || undefined;
  }

  async deleteDeal(id: number): Promise<boolean> {
    const result = await db.delete(deals).where(eq(deals.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async getActivities(): Promise<Activity[]> {
    return await db.select().from(activities).orderBy(activities.createdAt);
  }

  async getActivitiesByContact(contactId: number): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.contactId, contactId))
      .orderBy(activities.createdAt);
  }

  async getActivitiesByDeal(dealId: number): Promise<Activity[]> {
    return await db
      .select()
      .from(activities)
      .where(eq(activities.dealId, dealId))
      .orderBy(activities.createdAt);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const [activity] = await db
      .insert(activities)
      .values(insertActivity)
      .returning();
    return activity;
  }

  async getMetrics(): Promise<{
    totalContacts: number;
    activeDeals: number;
    revenue: number;
    conversionRate: number;
  }> {
    const allContacts = await db.select().from(contacts);
    const allDeals = await db.select().from(deals);
    
    const totalContacts = allContacts.length;
    const activeDeals = allDeals.filter(deal => !deal.stage.startsWith("closed")).length;
    
    const closedWonDeals = allDeals.filter(deal => deal.stage === "closed-won");
    const revenue = closedWonDeals.reduce((sum, deal) => 
      sum + parseFloat(deal.value), 0
    );
    
    const totalDeals = allDeals.length;
    const conversionRate = totalDeals > 0 ? (closedWonDeals.length / totalDeals) * 100 : 0;
    
    return {
      totalContacts,
      activeDeals,
      revenue,
      conversionRate,
    };
  }

  async getEvents(): Promise<Event[]> {
    return await db.select().from(events).orderBy(events.startTime);
  }

  async getEvent(id: number): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db
      .insert(events)
      .values(insertEvent)
      .returning();
    return event;
  }

  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db
      .update(events)
      .set(updates)
      .where(eq(events.id, id))
      .returning();
    return event || undefined;
  }

  async deleteEvent(id: number): Promise<boolean> {
    const result = await db.delete(events).where(eq(events.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }
}

export class MemStorage implements IStorage {
  private contacts: Map<number, Contact>;
  private deals: Map<number, Deal>;
  private activities: Map<number, Activity>;
  private events: Map<number, Event>;
  private currentContactId: number;
  private currentDealId: number;
  private currentActivityId: number;
  private currentEventId: number;

  constructor() {
    this.contacts = new Map();
    this.deals = new Map();
    this.activities = new Map();
    this.events = new Map();
    this.currentContactId = 1;
    this.currentDealId = 1;
    this.currentActivityId = 1;
    this.currentEventId = 1;
  }


  async getContacts(): Promise<Contact[]> {
    return Array.from(this.contacts.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getContact(id: number): Promise<Contact | undefined> {
    return this.contacts.get(id);
  }

  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = this.currentContactId++;
    const contact: Contact = {
      ...insertContact,
      id,
      status: insertContact.status || "active",
      company: insertContact.company || null,
      position: insertContact.position || null,
      phone: insertContact.phone || null,
      notes: insertContact.notes || null,
      lastContact: insertContact.lastContact || null,
      createdAt: new Date(),
    };
    this.contacts.set(id, contact);
    return contact;
  }

  async updateContact(id: number, updates: Partial<InsertContact>): Promise<Contact | undefined> {
    const contact = this.contacts.get(id);
    if (!contact) return undefined;
    
    const updatedContact = { ...contact, ...updates };
    this.contacts.set(id, updatedContact);
    return updatedContact;
  }

  async deleteContact(id: number): Promise<boolean> {
    return this.contacts.delete(id);
  }

  async getDeals(): Promise<Deal[]> {
    return Array.from(this.deals.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getDeal(id: number): Promise<Deal | undefined> {
    return this.deals.get(id);
  }

  async createDeal(insertDeal: InsertDeal): Promise<Deal> {
    const id = this.currentDealId++;
    const deal: Deal = {
      ...insertDeal,
      id,
      description: insertDeal.description || null,
      stage: insertDeal.stage || "prospect",
      contactId: insertDeal.contactId || null,
      expectedCloseDate: insertDeal.expectedCloseDate || null,
      probability: insertDeal.probability || null,
      createdAt: new Date(),
    };
    this.deals.set(id, deal);
    return deal;
  }

  async updateDeal(id: number, updates: Partial<InsertDeal>): Promise<Deal | undefined> {
    const deal = this.deals.get(id);
    if (!deal) return undefined;
    
    const updatedDeal = { ...deal, ...updates };
    this.deals.set(id, updatedDeal);
    return updatedDeal;
  }

  async deleteDeal(id: number): Promise<boolean> {
    return this.deals.delete(id);
  }

  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getActivitiesByContact(contactId: number): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.contactId === contactId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getActivitiesByDeal(dealId: number): Promise<Activity[]> {
    return Array.from(this.activities.values())
      .filter(activity => activity.dealId === dealId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = this.currentActivityId++;
    const activity: Activity = {
      ...insertActivity,
      id,
      contactId: insertActivity.contactId || null,
      dealId: insertActivity.dealId || null,
      createdAt: new Date(),
    };
    this.activities.set(id, activity);
    return activity;
  }

  async getMetrics(): Promise<{
    totalContacts: number;
    activeDeals: number;
    revenue: number;
    conversionRate: number;
  }> {
    const totalContacts = this.contacts.size;
    const activeDeals = Array.from(this.deals.values())
      .filter(deal => !deal.stage.startsWith("closed")).length;
    
    const closedWonDeals = Array.from(this.deals.values())
      .filter(deal => deal.stage === "closed-won");
    
    const revenue = closedWonDeals.reduce((sum, deal) => 
      sum + parseFloat(deal.value), 0
    );
    
    const totalDeals = this.deals.size;
    const conversionRate = totalDeals > 0 ? (closedWonDeals.length / totalDeals) * 100 : 0;
    
    return {
      totalContacts,
      activeDeals,
      revenue,
      conversionRate,
    };
  }

  async getEvents(): Promise<Event[]> {
    return Array.from(this.events.values()).sort((a, b) => 
      new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  }

  async getEvent(id: number): Promise<Event | undefined> {
    return this.events.get(id);
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const event: Event = {
      id: this.currentEventId++,
      ...insertEvent,
      description: insertEvent.description || null,
      location: insertEvent.location || null,
      contactId: insertEvent.contactId || null,
      dealId: insertEvent.dealId || null,
      googleEventId: insertEvent.googleEventId || null,
      isAllDay: insertEvent.isAllDay || false,
      recurrence: insertEvent.recurrence || null,
      reminderMinutes: insertEvent.reminderMinutes || 15,
      attendees: insertEvent.attendees || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.events.set(event.id, event);
    return event;
  }

  async updateEvent(id: number, updates: Partial<InsertEvent>): Promise<Event | undefined> {
    const existingEvent = this.events.get(id);
    if (!existingEvent) return undefined;

    const updatedEvent: Event = {
      ...existingEvent,
      ...updates,
      updatedAt: new Date(),
    };
    this.events.set(id, updatedEvent);
    return updatedEvent;
  }

  async deleteEvent(id: number): Promise<boolean> {
    return this.events.delete(id);
  }
}

export const storage = new MemStorage();
