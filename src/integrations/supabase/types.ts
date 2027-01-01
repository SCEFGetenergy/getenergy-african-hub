export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      academy_documents: {
        Row: {
          created_at: string
          doc_type: string
          file_name: string
          file_path: string
          id: string
          mime_type: string | null
          reviewer_note: string | null
          size_bytes: number
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          doc_type: string
          file_name: string
          file_path: string
          id?: string
          mime_type?: string | null
          reviewer_note?: string | null
          size_bytes?: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          doc_type?: string
          file_name?: string
          file_path?: string
          id?: string
          mime_type?: string | null
          reviewer_note?: string | null
          size_bytes?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      academy_exam_entries: {
        Row: {
          basis: string
          created_at: string
          decided_at: string | null
          decided_by: string | null
          email: string | null
          full_name: string
          id: string
          paper_id: string
          statement: string
          status: string
          team_note: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          basis: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email?: string | null
          full_name: string
          id?: string
          paper_id: string
          statement?: string
          status?: string
          team_note?: string | null
          user_id: string
        }
        Update: {
          basis?: string
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          email?: string | null
          full_name?: string
          id?: string
          paper_id?: string
          statement?: string
          status?: string
          team_note?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_entries_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_papers"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_papers: {
        Row: {
          id: string
          is_open: boolean
          kind: string
          max_attempts: number
          minutes: number
          objective_count: number
          pass_mark: number
          sort: number
          title: string
          written_count: number
        }
        ComputedFields: never
        Insert: {
          id: string
          is_open?: boolean
          kind: string
          max_attempts?: number
          minutes: number
          objective_count: number
          pass_mark: number
          sort?: number
          title: string
          written_count?: number
        }
        Update: {
          id?: string
          is_open?: boolean
          kind?: string
          max_attempts?: number
          minutes?: number
          objective_count?: number
          pass_mark?: number
          sort?: number
          title?: string
          written_count?: number
        }
        Relationships: []
      }
      academy_exam_questions: {
        Row: {
          active: boolean
          answer: string | null
          guide: string | null
          id: string
          kind: string
          marks: number
          model_answer: string | null
          options: Json | null
          paper_id: string
          prompt: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          answer?: string | null
          guide?: string | null
          id: string
          kind: string
          marks?: number
          model_answer?: string | null
          options?: Json | null
          paper_id: string
          prompt: string
          topic?: string | null
        }
        Update: {
          active?: boolean
          answer?: string | null
          guide?: string | null
          id?: string
          kind?: string
          marks?: number
          model_answer?: string | null
          options?: Json | null
          paper_id?: string
          prompt?: string
          topic?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_questions_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_papers"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_reviews: {
        Row: {
          created_at: string
          decided_at: string | null
          decided_by: string | null
          id: string
          reason: string
          reply: string | null
          sitting_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          reason: string
          reply?: string | null
          sitting_id: string
          status?: string
        }
        Update: {
          created_at?: string
          decided_at?: string | null
          decided_by?: string | null
          id?: string
          reason?: string
          reply?: string | null
          sitting_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_reviews_sitting_id_fkey"
            columns: ["sitting_id"]
            isOneToOne: true
            referencedRelation: "academy_exam_sittings"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_exam_sittings: {
        Row: {
          answers: NonNullable<Json>
          approved_at: string | null
          approved_by: string | null
          attempt: number
          deadline: string
          entry_id: string | null
          id: string
          intake_id: string | null
          marked_at: string | null
          marked_by: string | null
          objective_marks: number | null
          objective_total: number | null
          paper_id: string
          questions: NonNullable<Json>
          score: number | null
          started_at: string
          status: string
          submitted_at: string | null
          written_marks: Json | null
          written_score: number | null
          written_total: number | null
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          approved_at?: string | null
          approved_by?: string | null
          attempt?: number
          deadline: string
          entry_id?: string | null
          id?: string
          intake_id?: string | null
          marked_at?: string | null
          marked_by?: string | null
          objective_marks?: number | null
          objective_total?: number | null
          paper_id: string
          questions: NonNullable<Json>
          score?: number | null
          started_at?: string
          status?: string
          submitted_at?: string | null
          written_marks?: Json | null
          written_score?: number | null
          written_total?: number | null
        }
        Update: {
          answers?: NonNullable<Json>
          approved_at?: string | null
          approved_by?: string | null
          attempt?: number
          deadline?: string
          entry_id?: string | null
          id?: string
          intake_id?: string | null
          marked_at?: string | null
          marked_by?: string | null
          objective_marks?: number | null
          objective_total?: number | null
          paper_id?: string
          questions?: NonNullable<Json>
          score?: number | null
          started_at?: string
          status?: string
          submitted_at?: string | null
          written_marks?: Json | null
          written_score?: number | null
          written_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_exam_sittings_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_exam_sittings_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: false
            referencedRelation: "academy_intake"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academy_exam_sittings_paper_id_fkey"
            columns: ["paper_id"]
            isOneToOne: false
            referencedRelation: "academy_exam_papers"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_intake: {
        Row: {
          commitment_score: number | null
          created_at: string
          group_assigned: string | null
          id: string
          offer_deadline: string | null
          reference: string
          stage: string
          tuition_due_ngn: number | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          commitment_score?: number | null
          created_at?: string
          group_assigned?: string | null
          id: string
          offer_deadline?: string | null
          reference: string
          stage?: string
          tuition_due_ngn?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          commitment_score?: number | null
          created_at?: string
          group_assigned?: string | null
          id?: string
          offer_deadline?: string | null
          reference?: string
          stage?: string
          tuition_due_ngn?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academy_intake_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_intake_need_marks: {
        Row: {
          created_at: string
          intake_id: string
          marker: string
          marks: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          intake_id: string
          marker: string
          marks: number
        }
        Update: {
          created_at?: string
          intake_id?: string
          marker?: string
          marks?: number
        }
        Relationships: [
          {
            foreignKeyName: "academy_intake_need_marks_intake_id_fkey"
            columns: ["intake_id"]
            isOneToOne: false
            referencedRelation: "academy_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_intake_receipts: {
        Row: {
          created_at: string
          id: string
          kind: string
          request_id: string
          transfer_reference: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          request_id: string
          transfer_reference: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          request_id?: string
          transfer_reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "academy_intake_receipts_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "academy_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      academy_payments: {
        Row: {
          amount_ngn: number | null
          application_reference: string | null
          created_at: string
          id: string
          provider: string
          provider_reference: string | null
          purpose: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn?: number | null
          application_reference?: string | null
          created_at?: string
          id?: string
          provider?: string
          provider_reference?: string | null
          purpose: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_ngn?: number | null
          application_reference?: string | null
          created_at?: string
          id?: string
          provider?: string
          provider_reference?: string | null
          purpose?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      academy_profiles: {
        Row: {
          city: string | null
          consent_at: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          first_name: string
          gender: string | null
          interest: string | null
          last_name: string
          middle_name: string | null
          nationality: string | null
          occupation: string | null
          organisation: string | null
          phone: string | null
          qualification: string | null
          state: string | null
          student_id: string
          updated_at: string
          user_id: string
          years_experience: number | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          consent_at?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string
          gender?: string | null
          interest?: string | null
          last_name?: string
          middle_name?: string | null
          nationality?: string | null
          occupation?: string | null
          organisation?: string | null
          phone?: string | null
          qualification?: string | null
          state?: string | null
          student_id?: string
          updated_at?: string
          user_id: string
          years_experience?: number | null
        }
        Update: {
          city?: string | null
          consent_at?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          first_name?: string
          gender?: string | null
          interest?: string | null
          last_name?: string
          middle_name?: string | null
          nationality?: string | null
          occupation?: string | null
          organisation?: string | null
          phone?: string | null
          qualification?: string | null
          state?: string | null
          student_id?: string
          updated_at?: string
          user_id?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      admin_bootstrap: {
        Row: {
          attempts: number
          code_hash: string
          id: number
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          id?: number
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          attempts?: number
          code_hash?: string
          id?: number
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: []
      }
      admin_invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string | null
          revoked_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          revoked_at?: string | null
          role: Database["public"]["Enums"]["app_role"]
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string | null
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          token_hash?: string
        }
        Relationships: []
      }
      admin_permissions: {
        Row: {
          created_at: string
          granted_by: string | null
          permission: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          granted_by?: string | null
          permission: string
          user_id: string
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          permission?: string
          user_id?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_value: Json | null
          old_value: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_value?: Json | null
          old_value?: Json | null
        }
        Relationships: []
      }
      businesses: {
        Row: {
          can_sell: boolean
          code: string
          name: string
          selling_on: boolean
          sort: number
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          can_sell?: boolean
          code: string
          name: string
          selling_on?: boolean
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          can_sell?: boolean
          code?: string
          name?: string
          selling_on?: boolean
          sort?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      certification_employers: {
        Row: {
          certification_code: string
          created_at: string
          employer_name: string
          id: string
          recognised_on: string
        }
        ComputedFields: never
        Insert: {
          certification_code: string
          created_at?: string
          employer_name: string
          id?: string
          recognised_on?: string
        }
        Update: {
          certification_code?: string
          created_at?: string
          employer_name?: string
          id?: string
          recognised_on?: string
        }
        Relationships: []
      }
      certification_settings: {
        Row: {
          code: string
          fee_approved: boolean
          fee_ngn: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          fee_approved?: boolean
          fee_ngn?: number | null
          updated_at?: string
        }
        Update: {
          code?: string
          fee_approved?: boolean
          fee_ngn?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          body: string
          client_id: string
          created_at: string
          id: number
          room_id: string
          sender: string
          staff_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          client_id: string
          created_at?: string
          id?: never
          room_id: string
          sender?: string
          staff_id?: string | null
        }
        Update: {
          body?: string
          client_id?: string
          created_at?: string
          id?: never
          room_id?: string
          sender?: string
          staff_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_presence: {
        Row: {
          seen_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          seen_at?: string
          user_id: string
        }
        Update: {
          seen_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_rooms: {
        Row: {
          contact: string
          created_at: string
          id: string
          last_from: string
          last_text: string
          message_count: number
          name: string
          page: string | null
          secret_hash: string
          status: string
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact: string
          created_at?: string
          id?: string
          last_from?: string
          last_text?: string
          message_count?: number
          name: string
          page?: string | null
          secret_hash: string
          status?: string
          topic: string
          updated_at?: string
        }
        Update: {
          contact?: string
          created_at?: string
          id?: string
          last_from?: string
          last_text?: string
          message_count?: number
          name?: string
          page?: string | null
          secret_hash?: string
          status?: string
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      electricity_agents: {
        Row: {
          business_address: string | null
          business_name: string
          city_lga: string | null
          commission_rate: number
          commission_type: string
          created_at: string
          id: string
          state: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_address?: string | null
          business_name: string
          city_lga?: string | null
          commission_rate?: number
          commission_type?: string
          created_at?: string
          id?: string
          state?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_address?: string | null
          business_name?: string
          city_lga?: string | null
          commission_rate?: number
          commission_type?: string
          created_at?: string
          id?: string
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      electricity_api_connector_logs: {
        Row: {
          connector_id: string | null
          created_at: string
          error_message: string | null
          id: string
          request_payload: NonNullable<Json>
          request_type: string
          response_payload: NonNullable<Json>
          response_status: string | null
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          connector_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          request_payload?: NonNullable<Json>
          request_type: string
          response_payload?: NonNullable<Json>
          response_status?: string | null
          transaction_id?: string | null
        }
        Update: {
          connector_id?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          request_payload?: NonNullable<Json>
          request_type?: string
          response_payload?: NonNullable<Json>
          response_status?: string | null
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "electricity_api_connector_logs_connector_id_fkey"
            columns: ["connector_id"]
            isOneToOne: false
            referencedRelation: "electricity_api_connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "electricity_api_connector_logs_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "electricity_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_api_connectors: {
        Row: {
          auth_type: string | null
          base_url: string | null
          contact_person: string | null
          created_at: string
          fallback_provider: string | null
          id: string
          live_status: string
          priority_order: number
          provider_name: string
          provider_type: string
          sandbox_status: string
          support_email: string | null
          support_phone: string | null
          supported_discos: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          auth_type?: string | null
          base_url?: string | null
          contact_person?: string | null
          created_at?: string
          fallback_provider?: string | null
          id?: string
          live_status?: string
          priority_order?: number
          provider_name: string
          provider_type: string
          sandbox_status?: string
          support_email?: string | null
          support_phone?: string | null
          supported_discos?: string[]
          updated_at?: string
        }
        Update: {
          auth_type?: string | null
          base_url?: string | null
          contact_person?: string | null
          created_at?: string
          fallback_provider?: string | null
          id?: string
          live_status?: string
          priority_order?: number
          provider_name?: string
          provider_type?: string
          sandbox_status?: string
          support_email?: string | null
          support_phone?: string | null
          supported_discos?: string[]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_api_connectors_fallback_provider_fkey"
            columns: ["fallback_provider"]
            isOneToOne: false
            referencedRelation: "electricity_api_connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_corporate_accounts: {
        Row: {
          address: string | null
          admin_notes: string | null
          contact_person: string
          created_at: string
          email: string
          id: string
          main_disco: string | null
          monthly_electricity_spend_ngn: number | null
          number_of_meters: number
          organisation_name: string
          phone: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          admin_notes?: string | null
          contact_person: string
          created_at?: string
          email: string
          id?: string
          main_disco?: string | null
          monthly_electricity_spend_ngn?: number | null
          number_of_meters?: number
          organisation_name: string
          phone: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          admin_notes?: string | null
          contact_person?: string
          created_at?: string
          email?: string
          id?: string
          main_disco?: string | null
          monthly_electricity_spend_ngn?: number | null
          number_of_meters?: number
          organisation_name?: string
          phone?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      electricity_corporate_meters: {
        Row: {
          corporate_account_id: string
          created_at: string
          department: string | null
          disco: string
          id: string
          location_name: string | null
          meter_number: string
          meter_type: string
          status: string
        }
        ComputedFields: never
        Insert: {
          corporate_account_id: string
          created_at?: string
          department?: string | null
          disco: string
          id?: string
          location_name?: string | null
          meter_number: string
          meter_type: string
          status?: string
        }
        Update: {
          corporate_account_id?: string
          created_at?: string
          department?: string | null
          disco?: string
          id?: string
          location_name?: string | null
          meter_number?: string
          meter_type?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_corporate_meters_corporate_account_id_fkey"
            columns: ["corporate_account_id"]
            isOneToOne: false
            referencedRelation: "electricity_corporate_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_disco_api_routes: {
        Row: {
          backup_connector_id: string | null
          created_at: string
          disco_code: string
          disco_name: string
          id: string
          preferred_connector_id: string | null
          status: string
          supports_meter_verification: boolean
          supports_postpaid: boolean
          supports_prepaid: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          backup_connector_id?: string | null
          created_at?: string
          disco_code: string
          disco_name: string
          id?: string
          preferred_connector_id?: string | null
          status?: string
          supports_meter_verification?: boolean
          supports_postpaid?: boolean
          supports_prepaid?: boolean
          updated_at?: string
        }
        Update: {
          backup_connector_id?: string | null
          created_at?: string
          disco_code?: string
          disco_name?: string
          id?: string
          preferred_connector_id?: string | null
          status?: string
          supports_meter_verification?: boolean
          supports_postpaid?: boolean
          supports_prepaid?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_disco_api_routes_backup_connector_id_fkey"
            columns: ["backup_connector_id"]
            isOneToOne: false
            referencedRelation: "electricity_api_connectors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "electricity_disco_api_routes_preferred_connector_id_fkey"
            columns: ["preferred_connector_id"]
            isOneToOne: false
            referencedRelation: "electricity_api_connectors"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_disco_live: {
        Row: {
          confirmed_live: boolean
          label: string
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confirmed_live?: boolean
          label: string
          service_id: string
          updated_at?: string
        }
        Update: {
          confirmed_live?: boolean
          label?: string
          service_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      electricity_meter_verification_logs: {
        Row: {
          api_provider: string
          created_at: string
          customer_address: string | null
          customer_name: string
          disco: string
          error_message: string | null
          id: string
          meter_number: string
          meter_type: string
          minimum_amount_ngn: number
          tariff_class: string | null
          user_id: string
          verification_status: string
        }
        ComputedFields: never
        Insert: {
          api_provider?: string
          created_at?: string
          customer_address?: string | null
          customer_name: string
          disco: string
          error_message?: string | null
          id?: string
          meter_number: string
          meter_type: string
          minimum_amount_ngn?: number
          tariff_class?: string | null
          user_id: string
          verification_status?: string
        }
        Update: {
          api_provider?: string
          created_at?: string
          customer_address?: string | null
          customer_name?: string
          disco?: string
          error_message?: string | null
          id?: string
          meter_number?: string
          meter_type?: string
          minimum_amount_ngn?: number
          tariff_class?: string | null
          user_id?: string
          verification_status?: string
        }
        Relationships: []
      }
      electricity_order_events: {
        Row: {
          created_at: string
          event: string
          id: string
          order_id: string | null
          payload: NonNullable<Json>
          source: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          order_id?: string | null
          payload?: NonNullable<Json>
          source: string
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          order_id?: string | null
          payload?: NonNullable<Json>
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_order_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "electricity_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_orders: {
        Row: {
          amount_ngn: number
          created_at: string
          customer_address: string | null
          customer_message: string | null
          customer_name: string | null
          disco_label: string
          email: string
          gateway: string
          gateway_reference: string | null
          id: string
          last_error: string | null
          meter_number: string
          meter_type: string
          min_amount_ngn: number
          order_reference: string
          paid_amount_ngn: number | null
          paid_at: string | null
          pending_since: string | null
          phone: string
          request_id: string
          service_id: string
          status: string
          token: string | null
          units: string | null
          updated_at: string
          user_id: string | null
          vend_attempted_at: string | null
          vtpass_code: string | null
          vtpass_transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_ngn: number
          created_at?: string
          customer_address?: string | null
          customer_message?: string | null
          customer_name?: string | null
          disco_label: string
          email: string
          gateway: string
          gateway_reference?: string | null
          id?: string
          last_error?: string | null
          meter_number: string
          meter_type: string
          min_amount_ngn?: number
          order_reference: string
          paid_amount_ngn?: number | null
          paid_at?: string | null
          pending_since?: string | null
          phone: string
          request_id: string
          service_id: string
          status?: string
          token?: string | null
          units?: string | null
          updated_at?: string
          user_id?: string | null
          vend_attempted_at?: string | null
          vtpass_code?: string | null
          vtpass_transaction_id?: string | null
        }
        Update: {
          amount_ngn?: number
          created_at?: string
          customer_address?: string | null
          customer_message?: string | null
          customer_name?: string | null
          disco_label?: string
          email?: string
          gateway?: string
          gateway_reference?: string | null
          id?: string
          last_error?: string | null
          meter_number?: string
          meter_type?: string
          min_amount_ngn?: number
          order_reference?: string
          paid_amount_ngn?: number | null
          paid_at?: string | null
          pending_since?: string | null
          phone?: string
          request_id?: string
          service_id?: string
          status?: string
          token?: string | null
          units?: string | null
          updated_at?: string
          user_id?: string | null
          vend_attempted_at?: string | null
          vtpass_code?: string | null
          vtpass_transaction_id?: string | null
        }
        Relationships: []
      }
      electricity_payment_logs: {
        Row: {
          amount_ngn: number
          created_at: string
          error_message: string | null
          id: string
          payment_reference: string
          payment_status: string
          provider_name: string
          response_payload: NonNullable<Json>
          transaction_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_ngn?: number
          created_at?: string
          error_message?: string | null
          id?: string
          payment_reference: string
          payment_status?: string
          provider_name?: string
          response_payload?: NonNullable<Json>
          transaction_id?: string | null
        }
        Update: {
          amount_ngn?: number
          created_at?: string
          error_message?: string | null
          id?: string
          payment_reference?: string
          payment_status?: string
          provider_name?: string
          response_payload?: NonNullable<Json>
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "electricity_payment_logs_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "electricity_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_payment_providers: {
        Row: {
          created_at: string
          id: string
          provider_name: string
          provider_type: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          provider_name: string
          provider_type: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          provider_name?: string
          provider_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      electricity_platform_settings: {
        Row: {
          convenience_fee_ngn: number
          id: number
          live_mode_enabled: boolean
          mode: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          convenience_fee_ngn?: number
          id?: number
          live_mode_enabled?: boolean
          mode?: string
          updated_at?: string
        }
        Update: {
          convenience_fee_ngn?: number
          id?: number
          live_mode_enabled?: boolean
          mode?: string
          updated_at?: string
        }
        Relationships: []
      }
      electricity_private_config: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      electricity_rate_limits: {
        Row: {
          bucket: string
          hits: number
          window_start: string
        }
        ComputedFields: never
        Insert: {
          bucket: string
          hits?: number
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          window_start?: string
        }
        Relationships: []
      }
      electricity_refunds: {
        Row: {
          amount_ngn: number
          created_at: string
          gateway_refund_reference: string | null
          id: string
          order_id: string
          raw: NonNullable<Json>
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn: number
          created_at?: string
          gateway_refund_reference?: string | null
          id?: string
          order_id: string
          raw?: NonNullable<Json>
          reason: string
          status?: string
        }
        Update: {
          amount_ngn?: number
          created_at?: string
          gateway_refund_reference?: string | null
          id?: string
          order_id?: string
          raw?: NonNullable<Json>
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "electricity_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_saved_meters: {
        Row: {
          created_at: string
          disco: string
          id: string
          label: string
          meter_number: string
          meter_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disco: string
          id?: string
          label: string
          meter_number: string
          meter_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          disco?: string
          id?: string
          label?: string
          meter_number?: string
          meter_type?: string
          user_id?: string
        }
        Relationships: []
      }
      electricity_support_tickets: {
        Row: {
          admin_notes: string | null
          assigned_to: string | null
          created_at: string
          id: string
          issue_type: string
          message: string
          status: string
          transaction_id: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          id?: string
          issue_type: string
          message: string
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          assigned_to?: string | null
          created_at?: string
          id?: string
          issue_type?: string
          message?: string
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_support_tickets_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "electricity_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_token_requests: {
        Row: {
          admin_notes: string | null
          amount_ngn: number
          assigned_to: string | null
          city_lga: string
          consent_at: string
          created_at: string
          disco: string
          email: string
          full_name: string
          id: string
          meter_number: string
          meter_type: string
          phone: string
          preferred_contact_method: string
          request_reference: string
          state: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          amount_ngn: number
          assigned_to?: string | null
          city_lga: string
          consent_at?: string
          created_at?: string
          disco: string
          email: string
          full_name: string
          id?: string
          meter_number: string
          meter_type: string
          phone: string
          preferred_contact_method: string
          request_reference: string
          state: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          amount_ngn?: number
          assigned_to?: string | null
          city_lga?: string
          consent_at?: string
          created_at?: string
          disco?: string
          email?: string
          full_name?: string
          id?: string
          meter_number?: string
          meter_type?: string
          phone?: string
          preferred_contact_method?: string
          request_reference?: string
          state?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      electricity_transactions: {
        Row: {
          amount_ngn: number
          api_provider: string
          api_reference: string | null
          convenience_fee_ngn: number
          created_at: string
          customer_name: string
          disco: string
          id: string
          meter_number: string
          meter_type: string
          mode: string
          payment_method: string
          payment_status: string
          token_status: string
          token_value: string | null
          total_amount_ngn: number
          transaction_reference: string
          units: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn: number
          api_provider?: string
          api_reference?: string | null
          convenience_fee_ngn?: number
          created_at?: string
          customer_name: string
          disco: string
          id?: string
          meter_number: string
          meter_type: string
          mode?: string
          payment_method: string
          payment_status?: string
          token_status: string
          token_value?: string | null
          total_amount_ngn: number
          transaction_reference: string
          units?: number | null
          user_id: string
        }
        Update: {
          amount_ngn?: number
          api_provider?: string
          api_reference?: string | null
          convenience_fee_ngn?: number
          created_at?: string
          customer_name?: string
          disco?: string
          id?: string
          meter_number?: string
          meter_type?: string
          mode?: string
          payment_method?: string
          payment_status?: string
          token_status?: string
          token_value?: string | null
          total_amount_ngn?: number
          transaction_reference?: string
          units?: number | null
          user_id?: string
        }
        Relationships: []
      }
      electricity_user_roles: {
        Row: {
          created_at: string
          id: string
          role: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      electricity_wallet_transactions: {
        Row: {
          amount_ngn: number
          created_at: string
          id: string
          reference: string
          status: string
          transaction_type: string
          wallet_id: string
        }
        ComputedFields: never
        Insert: {
          amount_ngn: number
          created_at?: string
          id?: string
          reference: string
          status?: string
          transaction_type: string
          wallet_id: string
        }
        Update: {
          amount_ngn?: number
          created_at?: string
          id?: string
          reference?: string
          status?: string
          transaction_type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "electricity_wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "electricity_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      electricity_wallets: {
        Row: {
          balance_ngn: number
          created_at: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_ngn?: number
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance_ngn?: number
          created_at?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      intake_access_tokens: {
        Row: {
          expires_at: string
          request_reference: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          request_reference: string
          token_hash: string
        }
        Update: {
          expires_at?: string
          request_reference?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "intake_access_tokens_request_reference_fkey"
            columns: ["request_reference"]
            isOneToOne: false
            referencedRelation: "intake_requests"
            referencedColumns: ["reference"]
          },
        ]
      }
      intake_answers: {
        Row: {
          answer: string
          answered_via: string
          created_at: string
          id: string
          question_key: string
          question_text: string
          request_reference: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          answered_via: string
          created_at?: string
          id?: string
          question_key: string
          question_text: string
          request_reference: string
        }
        Update: {
          answer?: string
          answered_via?: string
          created_at?: string
          id?: string
          question_key?: string
          question_text?: string
          request_reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "intake_answers_request_reference_fkey"
            columns: ["request_reference"]
            isOneToOne: false
            referencedRelation: "intake_requests"
            referencedColumns: ["reference"]
          },
        ]
      }
      intake_question_sets: {
        Row: {
          id: string
          name: string
          questions: NonNullable<Json>
          service_key: string
          sort: number
          status: string
        }
        ComputedFields: never
        Insert: {
          id: string
          name: string
          questions?: NonNullable<Json>
          service_key: string
          sort?: number
          status?: string
        }
        Update: {
          id?: string
          name?: string
          questions?: NonNullable<Json>
          service_key?: string
          sort?: number
          status?: string
        }
        Relationships: []
      }
      intake_requests: {
        Row: {
          created_at: string
          reference: string
          request_id: string
          request_table: string
          service_key: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          reference: string
          request_id: string
          request_table: string
          service_key?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          reference?: string
          request_id?: string
          request_table?: string
          service_key?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "intake_requests_service_key_fkey"
            columns: ["service_key"]
            isOneToOne: false
            referencedRelation: "intake_question_sets"
            referencedColumns: ["service_key"]
          },
        ]
      }
      job_runs: {
        Row: {
          detail: string | null
          finished_at: string | null
          id: string
          job: string
          ok: boolean | null
          started_at: string
        }
        ComputedFields: never
        Insert: {
          detail?: string | null
          finished_at?: string | null
          id?: string
          job: string
          ok?: boolean | null
          started_at?: string
        }
        Update: {
          detail?: string | null
          finished_at?: string | null
          id?: string
          job?: string
          ok?: boolean | null
          started_at?: string
        }
        Relationships: []
      }
      kb_entries: {
        Row: {
          answer: string
          id: string
          keywords: string[]
          link_href: string | null
          link_label: string | null
          question: string
          source: string
          status: string
          topic_id: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          answer: string
          id?: string
          keywords?: string[]
          link_href?: string | null
          link_label?: string | null
          question: string
          source?: string
          status?: string
          topic_id: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          answer?: string
          id?: string
          keywords?: string[]
          link_href?: string | null
          link_label?: string | null
          question?: string
          source?: string
          status?: string
          topic_id?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kb_entries_topic_id_fkey"
            columns: ["topic_id"]
            isOneToOne: false
            referencedRelation: "kb_topics"
            referencedColumns: ["id"]
          },
        ]
      }
      kb_revision: {
        Row: {
          id: number
          revision: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          revision?: number
        }
        Update: {
          id?: number
          revision?: number
        }
        Relationships: []
      }
      kb_topics: {
        Row: {
          description: string
          id: string
          name: string
          slug: string
          sort: number
          status: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          id: string
          name: string
          slug: string
          sort?: number
          status?: string
        }
        Update: {
          description?: string
          id?: string
          name?: string
          slug?: string
          sort?: number
          status?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          company_name: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      service_requests: {
        Row: {
          company_name: string | null
          contact_email: string
          contact_name: string
          contact_phone: string | null
          created_at: string
          delete_reason: string | null
          deleted_at: string | null
          deleted_by: string | null
          details: NonNullable<Json>
          id: string
          is_test: boolean
          location: string | null
          reference: string
          request_type: string
          service_name: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          company_name?: string | null
          contact_email: string
          contact_name: string
          contact_phone?: string | null
          created_at?: string
          delete_reason?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          details?: NonNullable<Json>
          id?: string
          is_test?: boolean
          location?: string | null
          reference?: string
          request_type: string
          service_name: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          company_name?: string | null
          contact_email?: string
          contact_name?: string
          contact_phone?: string | null
          created_at?: string
          delete_reason?: string | null
          deleted_at?: string | null
          deleted_by?: string | null
          details?: NonNullable<Json>
          id?: string
          is_test?: boolean
          location?: string | null
          reference?: string
          request_type?: string
          service_name?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      service_statuses: {
        Row: {
          label: string
          path: string
          public_note: string | null
          slug: string
          sort_order: number
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          label: string
          path: string
          public_note?: string | null
          slug: string
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          label?: string
          path?: string
          public_note?: string | null
          slug?: string
          sort_order?: number
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      site_notices: {
        Row: {
          active: boolean
          id: number
          link_label: string | null
          link_url: string | null
          message: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: number
          link_label?: string | null
          link_url?: string | null
          message?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          active?: boolean
          id?: number
          link_label?: string | null
          link_url?: string | null
          message?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      sophia_messages: {
        Row: {
          created_at: string
          id: string
          message: NonNullable<Json>
          message_id: string
          role: string
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message: NonNullable<Json>
          message_id: string
          role: string
          thread_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: NonNullable<Json>
          message_id?: string
          role?: string
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sophia_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "sophia_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      sophia_threads: {
        Row: {
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string | null
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string | null
          visitor_token: string
        }
        Update: {
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string | null
          visitor_token?: string
        }
        Relationships: []
      }
      staff_business_scope: {
        Row: {
          business_code: string
          created_at: string
          granted_by: string | null
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_code: string
          created_at?: string
          granted_by?: string | null
          id?: string
          user_id: string
        }
        Update: {
          business_code?: string
          created_at?: string
          granted_by?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_business_scope_business_code_fkey"
            columns: ["business_code"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["code"]
          },
        ]
      }
      unanswered_questions: {
        Row: {
          alert_provider_status: number | null
          alert_status: string
          answer_entry_id: string | null
          created_at: string
          id: string
          page: string
          question: string
          reply_provider_status: number | null
          reply_status: string
          status: string
          thread_id: string
          visitor_email: string | null
        }
        ComputedFields: never
        Insert: {
          alert_provider_status?: number | null
          alert_status?: string
          answer_entry_id?: string | null
          created_at?: string
          id?: string
          page?: string
          question: string
          reply_provider_status?: number | null
          reply_status?: string
          status?: string
          thread_id: string
          visitor_email?: string | null
        }
        Update: {
          alert_provider_status?: number | null
          alert_status?: string
          answer_entry_id?: string | null
          created_at?: string
          id?: string
          page?: string
          question?: string
          reply_provider_status?: number | null
          reply_status?: string
          status?: string
          thread_id?: string
          visitor_email?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "unanswered_questions_answer_entry_id_fkey"
            columns: ["answer_entry_id"]
            isOneToOne: false
            referencedRelation: "kb_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unanswered_questions_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "sophia_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      academy_exam_approve: { Args: { p_sitting: string }; Returns: Json }
      academy_exam_ask_review: {
        Args: {
          p_email?: string
          p_reason: string
          p_reference?: string
          p_sitting: string
        }
        Returns: Json
      }
      academy_exam_close_review: {
        Args: { p_remark: boolean; p_reply: string; p_review: string }
        Returns: Json
      }
      academy_exam_decide_entry: {
        Args: { p_eligible: boolean; p_entry: string; p_note?: string }
        Returns: Json
      }
      academy_exam_expire: {
        Args: { p_intake: string; p_user: string }
        Returns: undefined
      }
      academy_exam_finalise: { Args: { p_sitting: string }; Returns: undefined }
      academy_exam_mark: {
        Args: { p_marks: Json; p_sitting: string }
        Returns: Json
      }
      academy_exam_overview: {
        Args: { p_email?: string; p_reference?: string }
        Returns: Json
      }
      academy_exam_request: {
        Args: {
          p_basis: string
          p_full_name: string
          p_paper: string
          p_statement: string
        }
        Returns: Json
      }
      academy_exam_save: {
        Args: {
          p_answers: Json
          p_email?: string
          p_final: boolean
          p_reference?: string
          p_sitting: string
        }
        Returns: Json
      }
      academy_exam_start: {
        Args: { p_email?: string; p_paper: string; p_reference?: string }
        Returns: Json
      }
      academy_intake_accept: {
        Args: { p_email: string; p_reference: string }
        Returns: Json
      }
      academy_intake_lookup: {
        Args: { p_email: string; p_reference: string }
        Returns: string
      }
      academy_intake_mark_need: {
        Args: { p_intake: string; p_marks: number }
        Returns: Json
      }
      academy_intake_report_payment: {
        Args: {
          p_email: string
          p_reference: string
          p_transfer_reference: string
        }
        Returns: Json
      }
      academy_intake_status: {
        Args: { p_email: string; p_reference: string }
        Returns: Json
      }
      accept_admin_invitation: { Args: { p_token: string }; Returns: string }
      answer_publish_unanswered: {
        Args: {
          p_answer: string
          p_id: string
          p_keywords?: string[]
          p_link_href?: string
          p_link_label?: string
          p_topic: string
        }
        Returns: string
      }
      archive_service_request: {
        Args: { p_id: string; p_reason?: string }
        Returns: undefined
      }
      chat_online: { Args: Record<PropertyKey, never>; Returns: boolean }
      chat_read: {
        Args: { p_after?: number; p_room: string; p_secret: string }
        Returns: Json
      }
      chat_seen: { Args: Record<PropertyKey, never>; Returns: undefined }
      chat_send: {
        Args: {
          p_client_id: string
          p_message: string
          p_room: string
          p_secret: string
        }
        Returns: undefined
      }
      chat_start: {
        Args: {
          p_client_id: string
          p_contact: string
          p_message: string
          p_name: string
          p_page?: string
          p_secret: string
          p_topic: string
        }
        Returns: string
      }
      check_lead_alert_token: { Args: { p_token: string }; Returns: boolean }
      claim_first_admin: { Args: { p_code: string }; Returns: string }
      create_admin_invitation: {
        Args: {
          p_email: string
          p_role: Database["public"]["Enums"]["app_role"]
        }
        Returns: string
      }
      electricity_check_cron_token: {
        Args: { p_token: string }
        Returns: boolean
      }
      electricity_claim_vend: { Args: { p_order_id: string }; Returns: boolean }
      electricity_hit_rate_limit: {
        Args: { p_bucket: string; p_limit: number; p_window_seconds: number }
        Returns: boolean
      }
      first_admin_available: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      generate_request_reference: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_intake_form: {
        Args: {
          p_bucket: string
          p_reference: string
          p_token: string
          p_user_id: string
        }
        Returns: Json
      }
      has_permission: {
        Args: { _permission: string; _user_id: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      intake_service_for: {
        Args: { p_details: Json; p_service: string; p_type: string }
        Returns: string
      }
      issue_intake_token: { Args: { p_reference: string }; Returns: string }
      list_team_members: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          permissions: string[]
          role: string
          user_id: string
        }[]
      }
      log_sophia_unanswered: {
        Args: {
          p_bucket: string
          p_email: string
          p_page: string
          p_question: string
          p_thread_id: string
          p_visitor_token: string
        }
        Returns: string
      }
      register_academy_course: {
        Args: {
          p_company_name?: string
          p_consent?: boolean
          p_contact_name: string
          p_contact_phone: string
          p_course_key: string
          p_details?: Json
          p_location?: string
        }
        Returns: Json
      }
      remove_staff_role: {
        Args: {
          p_role: Database["public"]["Enums"]["app_role"]
          p_user_id: string
        }
        Returns: undefined
      }
      request_ip_allowed: {
        Args: { p_limit: number; p_scope: string; p_window_seconds: number }
        Returns: boolean
      }
      restore_service_request: { Args: { p_id: string }; Returns: undefined }
      revoke_admin_invitation: { Args: { p_id: string }; Returns: undefined }
      run_electricity_sandbox_transaction: {
        Args: {
          p_amount_ngn: number
          p_customer_name: string
          p_disco: string
          p_meter_number: string
          p_meter_type: string
          p_payment_method: string
        }
        Returns: Json
      }
      save_intake_answers: {
        Args: {
          p_answers: Json
          p_bucket: string
          p_reference: string
          p_token: string
          p_user_id: string
          p_via?: string
        }
        Returns: number
      }
      set_admin_permission: {
        Args: { p_granted: boolean; p_permission: string; p_user_id: string }
        Returns: undefined
      }
      set_business_selling: {
        Args: { p_code: string; p_on: boolean }
        Returns: undefined
      }
      set_staff_business: {
        Args: { p_code: string; p_granted: boolean; p_user_id: string }
        Returns: undefined
      }
      staff_covers_business: {
        Args: { _code: string; _user_id: string }
        Returns: boolean
      }
      staff_mfa_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      submit_electricity_token_request: {
        Args: {
          p_amount_ngn: number
          p_city_lga: string
          p_consent: boolean
          p_disco: string
          p_email: string
          p_full_name: string
          p_meter_number: string
          p_meter_type: string
          p_phone: string
          p_preferred_contact_method: string
          p_state: string
        }
        Returns: string
      }
      submit_service_request: {
        Args: {
          p_company_name?: string
          p_contact_email: string
          p_contact_name: string
          p_contact_phone?: string
          p_details?: Json
          p_location?: string
          p_request_type: string
          p_service_name: string
        }
        Returns: string
      }
      submit_sophia_intake: {
        Args: {
          p_answers: Json
          p_bucket: string
          p_contact: Json
          p_service_key: string
          p_thread_id: string
          p_visitor_token: string
        }
        Returns: Json
      }
      verify_electricity_meter_sandbox: {
        Args: { p_disco: string; p_meter_number: string; p_meter_type: string }
        Returns: Json
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "staff"
        | "support"
        | "manager"
        | "finance"
        | "examiner"
        | "auditor"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: [
        "admin",
        "staff",
        "support",
        "manager",
        "finance",
        "examiner",
        "auditor",
      ],
    },
  },
} as const
