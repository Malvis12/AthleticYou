import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { Product } from '../types/product';
import { CustomerOrder, OrderStatus, StoreSettings, NigerianStateSetting } from '../types/store';
import {
  db,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  OperationType,
  formatFirestoreError,
} from './firebase';

export const SUPABASE_URL = `firestore://${FIREBASE_PROJECT_ID}/${FIRESTORE_DATABASE_ID}`;

export interface SupabaseResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export const SupabaseAPI = {
  // 1. PRODUCTS (Cloud Firestore)
  async getProducts(): Promise<Product[]> {
    try {
      const q = query(collection(db, 'products'), orderBy('created_at', 'asc'));
      const snap = await getDocs(q);
      return snap.docs.map((docSnap) => {
        const row = docSnap.data();
        return {
          id: row.id || docSnap.id,
          name: row.name,
          slug: row.slug || String(row.name || '').toLowerCase().replace(/\s+/g, '-'),
          category: row.category,
          subcategory: row.subcategory || 'Equipment',
          price: Number(row.price),
          images: {
            primary: row.image_url || '/Dumbbell.jpg',
            secondary: row.image_url || '/Dumbbell.jpg',
          },
          rating: 5.0,
          reviewCount: 1,
          badge: row.badge || undefined,
          description: row.description || '',
          shortDescription: row.short_description || row.description || '',
          features: [],
          specifications: {},
          includedItems: [],
          variants: Array.isArray(row.variants) ? row.variants : undefined,
          weightOptions: Array.isArray(row.weight_options)
            ? row.weight_options
                .filter((w: any) => w && typeof w.label === 'string')
                .map((w: any) => ({ label: String(w.label), price: Number(w.price) || 0 }))
            : undefined,
          inStock: row.in_stock !== false,
        };
      });
    } catch (err: any) {
      formatFirestoreError(err, OperationType.LIST, 'products');
      return [];
    }
  },

  async insertProduct(product: Product): Promise<SupabaseResult> {
    try {
      await setDoc(doc(db, 'products', product.id), {
        id: product.id,
        name: product.name,
        slug: product.slug,
        category: product.category,
        subcategory: product.subcategory || 'Equipment',
        price: product.price,
        image_url: product.images.primary,
        badge: product.badge || null,
        short_description: product.shortDescription,
        description: product.description,
        variants: product.variants && product.variants.length > 0 ? product.variants : [],
        weight_options:
          product.weightOptions && product.weightOptions.length > 0
            ? product.weightOptions.map((w) => ({ label: w.label, price: Number(w.price) || 0 }))
            : [],
        in_stock: product.inStock !== false,
        created_at: new Date().toISOString(),
      });
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.CREATE, `products/${product.id}`),
      };
    }
  },

  async updateProduct(
    id: string,
    updates: Partial<Product> & { imageUrl?: string }
  ): Promise<SupabaseResult> {
    const payload: Record<string, any> = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.category !== undefined) payload.category = updates.category;
    if (updates.subcategory !== undefined) payload.subcategory = updates.subcategory;
    if (updates.price !== undefined) payload.price = updates.price;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.badge !== undefined) payload.badge = updates.badge;
    if (updates.shortDescription !== undefined) payload.short_description = updates.shortDescription;
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.variants !== undefined) payload.variants = updates.variants;
    if (updates.weightOptions !== undefined) {
      payload.weight_options = updates.weightOptions.map((w) => ({
        label: w.label,
        price: Number(w.price) || 0,
      }));
    }
    if (updates.inStock !== undefined) payload.in_stock = updates.inStock;

    try {
      await updateDoc(doc(db, 'products', id), payload);
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.UPDATE, `products/${id}`),
      };
    }
  },

  async deleteProduct(id: string): Promise<SupabaseResult> {
    try {
      await deleteDoc(doc(db, 'products', id));
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.DELETE, `products/${id}`),
      };
    }
  },

  // 2. ORDERS (Cloud Firestore)
  async getOrders(): Promise<CustomerOrder[]> {
    try {
      const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((docSnap) => {
        const row = docSnap.data();
        return {
          id: row.id || docSnap.id,
          orderNumber: row.order_number,
          createdAt: row.created_at,
          status: row.status as OrderStatus,
          customerName: row.customer_name,
          phone: row.phone,
          email: row.email || '',
          address: row.address,
          city: row.city,
          stateCode: row.state_code,
          stateName: row.state_name,
          deliveryNotes: row.delivery_notes || '',
          preferredDeliveryDate: row.preferred_delivery_date || '',
          paymentMethod: row.payment_method,
          items: row.items || [],
          subtotal: Number(row.subtotal),
          shippingFee: Number(row.shipping_fee),
          grandTotal: Number(row.grand_total),
        };
      });
    } catch (err: any) {
      formatFirestoreError(err, OperationType.LIST, 'orders');
      return [];
    }
  },

  async insertOrder(order: CustomerOrder): Promise<SupabaseResult> {
    try {
      await setDoc(doc(db, 'orders', order.id), {
        id: order.id,
        order_number: order.orderNumber,
        customer_name: order.customerName,
        phone: order.phone,
        email: order.email || '',
        address: order.address,
        city: order.city,
        state_code: order.stateCode,
        state_name: order.stateName,
        delivery_notes: order.deliveryNotes || '',
        preferred_delivery_date: order.preferredDeliveryDate || null,
        payment_method: order.paymentMethod,
        items: order.items,
        subtotal: order.subtotal,
        shipping_fee: order.shippingFee,
        grand_total: order.grandTotal,
        status: order.status,
        created_at: order.createdAt || new Date().toISOString(),
      });
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.CREATE, `orders/${order.id}`),
      };
    }
  },

  async updateOrderStatus(id: string, status: OrderStatus): Promise<SupabaseResult> {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.UPDATE, `orders/${id}`),
      };
    }
  },

  async deleteOrder(id: string): Promise<SupabaseResult> {
    try {
      await deleteDoc(doc(db, 'orders', id));
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.DELETE, `orders/${id}`),
      };
    }
  },

  // 3. SETTINGS (Cloud Firestore)
  async getSettings(): Promise<StoreSettings | null> {
    try {
      const snap = await getDoc(doc(db, 'store_settings', 'default'));
      if (!snap.exists()) return null;
      const row = snap.data();
      return {
        storeName: row.store_name,
        tagline: row.tagline,
        whatsappNumber: row.whatsapp_number,
        supportEmail: row.support_email,
        bankName: row.bank_name,
        accountName: row.account_name,
        accountNumber: row.account_number,
        heroHeadline: row.hero_headline,
        heroSubheadline: row.hero_subheadline,
        heroSubtitle: row.hero_subtitle,
        heroImageUrl: row.hero_image_url || '/Dumbbell.jpg',
        marqueeTexts: Array.isArray(row.marquee_texts)
          ? row.marquee_texts
          : JSON.parse(row.marquee_texts || '[]'),
        freeShippingEnabled: Boolean(row.free_shipping_enabled),
      };
    } catch (err: any) {
      formatFirestoreError(err, OperationType.GET, 'store_settings/default');
      return null;
    }
  },

  async saveSettings(settings: StoreSettings): Promise<SupabaseResult> {
    try {
      await setDoc(
        doc(db, 'store_settings', 'default'),
        {
          id: 'default',
          store_name: settings.storeName,
          tagline: settings.tagline,
          whatsapp_number: settings.whatsappNumber,
          support_email: settings.supportEmail,
          bank_name: settings.bankName,
          account_name: settings.accountName,
          account_number: settings.accountNumber,
          hero_headline: settings.heroHeadline,
          hero_subheadline: settings.heroSubheadline,
          hero_subtitle: settings.heroSubtitle,
          hero_image_url: settings.heroImageUrl,
          marquee_texts: settings.marqueeTexts,
          free_shipping_enabled: Boolean(settings.freeShippingEnabled),
          updated_at: new Date().toISOString(),
        },
        { merge: true }
      );
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.WRITE, 'store_settings/default'),
      };
    }
  },

  // 4. SHIPPING (Cloud Firestore)
  async getShipping(): Promise<NigerianStateSetting[]> {
    try {
      const snap = await getDocs(collection(db, 'shipping_rates'));
      return snap.docs.map((docSnap) => {
        const r = docSnap.data();
        return {
          code: r.code || docSnap.id,
          name: r.name,
          fee: Number(r.fee),
          deliveryDays: r.delivery_days,
        };
      });
    } catch (err: any) {
      formatFirestoreError(err, OperationType.LIST, 'shipping_rates');
      return [];
    }
  },

  async updateShippingState(
    code: string,
    fee: number,
    deliveryDays: string
  ): Promise<SupabaseResult> {
    try {
      await updateDoc(doc(db, 'shipping_rates', code), {
        fee,
        delivery_days: deliveryDays,
      });
      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: formatFirestoreError(err, OperationType.UPDATE, `shipping_rates/${code}`),
      };
    }
  },
};
