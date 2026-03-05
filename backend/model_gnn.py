# """
# MicroBioTransform GNN - Model Architecture
# Heterogeneous Graph Neural Network for drug-microbiome interaction prediction
# """

# import torch
# import torch.nn as nn
# import torch.nn.functional as F
# from torch_geometric.nn import HeteroConv, SAGEConv, Linear, BatchNorm
# from torch_geometric.data import HeteroData


# class MicroBioGNN(nn.Module):
#     """
#     Heterogeneous GNN for predicting drug-microbiome biotransformation risk.
    
#     Node types : drug, bacteria, enzyme, disease, protein
#     Edge types : drug→bacteria (interacts), bacteria→disease, bacteria→protein, drug→bacteria (impacts)
#     Output     : 3-class risk (High=2, Medium=1, Low=0) per drug-bacteria pair
#     """

#     def __init__(self, hidden_dim=128, num_classes=3, dropout=0.3):
#         super().__init__()
#         self.hidden_dim = hidden_dim
#         self.dropout    = dropout

#         # ── Input projections (map variable-dim node features → hidden_dim) ──
#         self.drug_proj     = Linear(13, hidden_dim)
#         self.bac_proj      = Linear(5,  hidden_dim)
#         self.enz_proj      = Linear(13, hidden_dim)
#         self.dis_proj      = Linear(1,  hidden_dim)
#         self.prot_proj     = Linear(1,  hidden_dim)

#         # ── Layer 1 — HeteroConv ──────────────────────────────────────────────
#         self.conv1 = HeteroConv({
#             ('drug',     'interacts', 'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'associated_with', 'disease'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'expresses',  'protein'):  SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('drug',     'impacts',    'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#         }, aggr='sum')

#         # ── Layer 2 ───────────────────────────────────────────────────────────
#         self.conv2 = HeteroConv({
#             ('drug',     'interacts', 'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'associated_with', 'disease'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'expresses',  'protein'):  SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('drug',     'impacts',    'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#         }, aggr='sum')

#         # ── Layer 3 ───────────────────────────────────────────────────────────
#         self.conv3 = HeteroConv({
#             ('drug',     'interacts', 'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'associated_with', 'disease'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('bacteria', 'expresses',  'protein'):  SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#             ('drug',     'impacts',    'bacteria'): SAGEConv((hidden_dim, hidden_dim), hidden_dim),
#         }, aggr='sum')

#         # ── Batch normalisation ───────────────────────────────────────────────
#         self.bn_drug = BatchNorm(hidden_dim)
#         self.bn_bac  = BatchNorm(hidden_dim)

#         # ── Classifier head ───────────────────────────────────────────────────
#         # Input: concatenated [drug_emb | bacteria_emb | enzyme_emb]
#         self.classifier = nn.Sequential(
#             nn.Linear(hidden_dim * 3, 256),
#             nn.ReLU(),
#             nn.Dropout(dropout),
#             nn.Linear(256, 128),
#             nn.ReLU(),
#             nn.Dropout(dropout),
#             nn.Linear(128, num_classes)
#         )

#     def encode(self, x_dict, edge_index_dict):
#         """Run graph convolutions and return node embeddings."""

#         # Project all node features to hidden_dim
#         h = {
#             'drug':     F.relu(self.drug_proj(x_dict['drug'])),
#             'bacteria': F.relu(self.bac_proj(x_dict['bacteria'])),
#             'enzyme':   F.relu(self.enz_proj(x_dict['enzyme'])),
#             'disease':  F.relu(self.dis_proj(x_dict['disease'])),
#             'protein':  F.relu(self.prot_proj(x_dict['protein'])),
#         }

#         # Layer 1
#         h = self.conv1(h, edge_index_dict)
#         h = {k: F.relu(v) for k, v in h.items()}
#         h['drug']     = self.bn_drug(h['drug'])
#         h['bacteria'] = self.bn_bac(h['bacteria'])

#         # Layer 2
#         h = self.conv2(h, edge_index_dict)
#         h = {k: F.relu(v) for k, v in h.items()}

#         # Layer 3
#         h = self.conv3(h, edge_index_dict)
#         h = {k: F.dropout(v, p=self.dropout, training=self.training) for k, v in h.items()}

#         return h

#     def forward(self, x_dict, edge_index_dict, drug_idx, bac_idx, enz_idx):
#         """
#         Forward pass for a batch of (drug, bacteria, enzyme) triples.

#         Args:
#             x_dict        : node feature dict
#             edge_index_dict: edge index dict
#             drug_idx      : LongTensor [batch_size] — drug node indices
#             bac_idx       : LongTensor [batch_size] — bacteria node indices
#             enz_idx       : LongTensor [batch_size] — enzyme node indices

#         Returns:
#             logits: FloatTensor [batch_size, 3]
#         """
#         h = self.encode(x_dict, edge_index_dict)

#         # Gather embeddings for each sample in the batch
#         drug_emb = h['drug'][drug_idx]       # [B, hidden_dim]
#         bac_emb  = h['bacteria'][bac_idx]    # [B, hidden_dim]
#         enz_emb  = h['enzyme'][enz_idx]      # [B, hidden_dim]

#         # Concatenate and classify
#         combined = torch.cat([drug_emb, bac_emb, enz_emb], dim=-1)  # [B, hidden_dim*3]
#         return self.classifier(combined)


# def get_model(hidden_dim=128, num_classes=3, dropout=0.3):
#     return MicroBioGNN(hidden_dim=hidden_dim, num_classes=num_classes, dropout=dropout)





import torch
import torch.nn as nn
import torch.nn.functional as F
from torch_geometric.nn import HeteroConv, SAGEConv, Linear


class MicroBioGNN(nn.Module):
    def __init__(self, hidden_dim=128, num_classes=3, dropout=0.3,
                 drug_in=13, bacteria_in=5, enzyme_in=13,
                 disease_in=1, protein_in=1):
        super().__init__()

        self.dropout = dropout

        # --- Input projections for every node type ---
        self.proj_drug     = Linear(drug_in,     hidden_dim)
        self.proj_bacteria = Linear(bacteria_in, hidden_dim)
        self.proj_enzyme   = Linear(enzyme_in,   hidden_dim)
        self.proj_disease  = Linear(disease_in,  hidden_dim)
        self.proj_protein  = Linear(protein_in,  hidden_dim)

        # --- HeteroConv layer 1 ---
        # Reverse edges added so 'drug' appears as destination and gets updated
        self.conv1 = HeteroConv({
            ('drug',     'interacts',       'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_interacts',   'drug'):     SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'associated_with', 'disease'):  SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'expresses',       'protein'):  SAGEConv(hidden_dim, hidden_dim),
            ('drug',     'impacts',         'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_impacts',     'drug'):     SAGEConv(hidden_dim, hidden_dim),
        }, aggr='mean')

        # --- HeteroConv layer 2 ---
        self.conv2 = HeteroConv({
            ('drug',     'interacts',       'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_interacts',   'drug'):     SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'associated_with', 'disease'):  SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'expresses',       'protein'):  SAGEConv(hidden_dim, hidden_dim),
            ('drug',     'impacts',         'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_impacts',     'drug'):     SAGEConv(hidden_dim, hidden_dim),
        }, aggr='mean')

        # --- HeteroConv layer 3 ---
        self.conv3 = HeteroConv({
            ('drug',     'interacts',       'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_interacts',   'drug'):     SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'associated_with', 'disease'):  SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'expresses',       'protein'):  SAGEConv(hidden_dim, hidden_dim),
            ('drug',     'impacts',         'bacteria'): SAGEConv(hidden_dim, hidden_dim),
            ('bacteria', 'rev_impacts',     'drug'):     SAGEConv(hidden_dim, hidden_dim),
        }, aggr='mean')

        # Batch norms
        self.bn_drug     = nn.BatchNorm1d(hidden_dim)
        self.bn_bacteria = nn.BatchNorm1d(hidden_dim)
        self.bn_enzyme   = nn.BatchNorm1d(hidden_dim)

        # --- Classifier head ---
        # Concatenate drug + bacteria + enzyme embeddings -> 3 * hidden_dim
        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim * 3, 256),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Dropout(dropout * 0.67),
            nn.Linear(128, num_classes)
        )

    def _add_reverse_edges(self, edge_index_dict):
        """Add reverse edges so drug nodes receive messages and get updated."""
        new_edges = dict(edge_index_dict)
        if ('drug', 'interacts', 'bacteria') in edge_index_dict:
            ei = edge_index_dict[('drug', 'interacts', 'bacteria')]
            new_edges[('bacteria', 'rev_interacts', 'drug')] = ei.flip(0)
        if ('drug', 'impacts', 'bacteria') in edge_index_dict:
            ei = edge_index_dict[('drug', 'impacts', 'bacteria')]
            new_edges[('bacteria', 'rev_impacts', 'drug')] = ei.flip(0)
        return new_edges

    def encode(self, x_dict, edge_index_dict):
        # Project all node types to hidden_dim
        h = {
            'drug':     F.relu(self.proj_drug(x_dict['drug'])),
            'bacteria': F.relu(self.proj_bacteria(x_dict['bacteria'])),
            'enzyme':   F.relu(self.proj_enzyme(x_dict['enzyme'])),
            'disease':  F.relu(self.proj_disease(x_dict['disease'])),
            'protein':  F.relu(self.proj_protein(x_dict['protein'])),
        }

        # Add reverse edges so drug gets updated during message passing
        edge_index_dict = self._add_reverse_edges(edge_index_dict)

        # Conv layer 1 — keep original h for any node type not updated
        h_new = self.conv1(h, edge_index_dict)
        h = {k: F.relu(h_new[k]) if k in h_new else h[k] for k in h}

        # Conv layer 2
        h_new = self.conv2(h, edge_index_dict)
        h = {k: F.relu(h_new[k]) if k in h_new else h[k] for k in h}

        # Conv layer 3
        h_new = self.conv3(h, edge_index_dict)
        h = {k: F.relu(h_new[k]) if k in h_new else h[k] for k in h}

        # Batch norm on key types
        h['drug']     = self.bn_drug(h['drug'])
        h['bacteria'] = self.bn_bacteria(h['bacteria'])
        h['enzyme']   = self.bn_enzyme(h['enzyme'])

        return h

    def forward(self, x_dict, edge_index_dict, drug_idx, bac_idx, enz_idx):
        h = self.encode(x_dict, edge_index_dict)

        drug_emb = h['drug'][drug_idx]
        bac_emb  = h['bacteria'][bac_idx]
        enz_emb  = h['enzyme'][enz_idx]

        combined = torch.cat([drug_emb, bac_emb, enz_emb], dim=1)
        return self.classifier(combined)


def get_model(hidden_dim=128, num_classes=3, dropout=0.3,
              drug_in=13, bacteria_in=5, enzyme_in=13,
              disease_in=1, protein_in=1):
    """
    Factory function called by train_gnn.py:
        model = get_model(hidden_dim=128, num_classes=3, dropout=0.3)

    Feature dimensions default to match build_graph.py output.
    Override if your graph has different shapes.
    """
    return MicroBioGNN(
        hidden_dim=hidden_dim,
        num_classes=num_classes,
        dropout=dropout,
        drug_in=drug_in,
        bacteria_in=bacteria_in,
        enzyme_in=enzyme_in,
        disease_in=disease_in,
        protein_in=protein_in,
    )