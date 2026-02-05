export interface IFindPayload {
  page?: number;
  size?: number;
  search?: string;
  filters?: string;
  name?: string;
  order?: string;
  order_by?: string;
  page_type?: string;
  page_id?: string;
  page_module?: string;
  status?: boolean | string;
  is_published?: boolean | string;
  type?: string;
  product_category_id?: string;
  organization_id?: string;
  product_id?: string;
  diamond_category_id?: string;
  is_published_product?: boolean | string;
  lang?: string;
}

export interface IRequest {
  headers: any;
  user: {
    user_id: string;
  };
  body: any;
}
